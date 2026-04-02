const express = require('express');
const router = express.Router();
const { User, Order } = require('../db/database');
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

// --- Admin Routes ---

// Get all users
router.get('/all', authenticate, isAdmin, async (req, res) => {
    try {
        let users = await User.find().select('-password').sort({ username: 1 }).lean();
        users = users.map(u => ({ ...u, id: u._id }));
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: 'Error fetching users' });
    }
});

// Delete a user and their orders
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
    console.log(`[Admin] Attempting to delete user: ${req.params.id}`);
    try {
        const userId = req.params.id;
        
        // Prevent deleting the main admin
        const targetUser = await User.findById(userId);
        if (targetUser && targetUser.username === 'admin') {
            console.warn(`[Admin] Prevention: Cannot delete primary admin ${userId}`);
            return res.status(400).json({ error: 'Cannot delete the primary admin account.' });
        }

        // Delete associated orders first
        const orderResult = await Order.deleteMany({ userId: userId });
        console.log(`[Admin] Deleted ${orderResult.deletedCount} orders for user ${userId}`);
        
        // Delete user
        const deletedUser = await User.findByIdAndDelete(userId);
        if (!deletedUser) {
            console.warn(`[Admin] User not found: ${userId}`);
            return res.status(404).json({ error: 'User not found' });
        }

        console.log(`[Admin] Successfully deleted user: ${userId}`);
        res.json({ message: 'User and associated orders deleted successfully' });
    } catch (err) {
        console.error(`[Admin] Error deleting user: ${err.message}`);
        res.status(500).json({ error: 'Error deleting user' });
    }
});

module.exports = router;
