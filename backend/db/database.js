const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Define Schemas
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    roles: { type: String, default: 'user' }
});

const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    customerName: String,
    pickupDate: String,
    deliveryDate: { type: String, default: null },
    status: { type: String, default: 'Pending', enum: ['Pending', 'Washing', 'Ironing', 'Ready', 'Delivered'] },
    itemsCount: Number,
    price: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Order = mongoose.model('Order', orderSchema);

const connectDB = async () => {
    try {
        // Connect to local MongoDB instance
        await mongoose.connect('mongodb://127.0.0.1:27017/laundry-system');
        console.log('Connected to MongoDB database.');
        
        // Seed default admin
        const adminExists = await User.findOne({ username: 'admin' });
        if (!adminExists) {
            const hash = await bcrypt.hash('admin123', 10);
            await User.create({ username: 'admin', password: hash, roles: 'admin' });
        }
    } catch (err) {
        console.error('Error opening database', err.message);
        process.exit(1);
    }
};

module.exports = { connectDB, User, Order };
