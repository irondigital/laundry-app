const express = require('express');
const router = express.Router();
const { Order } = require('../db/database');
const jwt = require('jsonwebtoken');

const SECRET_KEY = 'your_secret_key_here'; // Must match auth.js

// Middleware to authenticate
const authenticate = (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access denied' });

    try {
        const verified = jwt.verify(token, SECRET_KEY);
        req.user = verified;
        next();
    } catch (err) {
        res.status(400).json({ error: 'Invalid token' });
    }
};

// Middleware for Admin
const isAdmin = (req, res, next) => {
    if (req.user.roles !== 'admin') {
        return res.status(403).json({ error: 'Access denied, admin only' });
    }
    next();
};

// Create a new laundry order
router.post('/', authenticate, async (req, res) => {
    const { pickupDate, itemsCount } = req.body;
    try {
        const newOrder = await Order.create({
            userId: req.user.id,
            customerName: req.user.username,
            pickupDate,
            itemsCount
        });
        res.status(201).json({ id: newOrder._id, pickupDate, status: newOrder.status });
    } catch (err) {
        res.status(500).json({ error: 'Failed to create order' });
    }
});

// Get user specific orders
router.get('/my-orders', authenticate, async (req, res) => {
    try {
        // Need to map _id to id to match frontend expectation
        let orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
        orders = orders.map(o => ({ ...o, id: o._id }));
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: 'Error fetching orders' });
    }
});

// --- Admin Routes ---

// Get all orders
router.get('/all', authenticate, isAdmin, async (req, res) => {
    try {
        let orders = await Order.find().sort({ createdAt: -1 }).lean();
        orders = orders.map(o => ({ ...o, id: o._id }));
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: 'Error fetching orders' });
    }
});

// Update order status and delivery date
router.put('/:id/status', authenticate, isAdmin, async (req, res) => {
    const { status, deliveryDate, price } = req.body;
    try {
        const updateData = { status };
        if (deliveryDate !== undefined) {
            updateData.deliveryDate = deliveryDate;
        }
        if (price !== undefined) {
            updateData.price = price;
        }
        await Order.findByIdAndUpdate(req.params.id, updateData);
        res.json({ message: 'Order updated successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Error updating order' });
    }
});

// Delete an order
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
    console.log(`[Admin] Attempting to delete order: ${req.params.id}`);
    try {
        const deletedOrder = await Order.findByIdAndDelete(req.params.id);
        if (!deletedOrder) {
            console.warn(`[Admin] Order not found: ${req.params.id}`);
            return res.status(404).json({ error: 'Order not found' });
        }
        console.log(`[Admin] Successfully deleted order: ${req.params.id}`);
        res.json({ message: 'Order deleted successfully' });
    } catch (err) {
        console.error(`[Admin] Error deleting order: ${err.message}`);
        res.status(500).json({ error: 'Error deleting order' });
    }
});

module.exports = router;
