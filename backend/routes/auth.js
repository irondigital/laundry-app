const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../db/database');

const SECRET_KEY = 'your_secret_key_here'; // In production, use environment variables

// Register User
router.post('/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({ username, password: hash, roles: 'user' });
        res.status(201).json({ id: user._id, username: user.username, roles: user.roles });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ error: "Username already exists" });
        }
        res.status(500).json({ error: "Server error" });
    }
});

// Login User/Admin
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        
        const token = jwt.sign({ id: user._id, roles: user.roles, username: user.username }, SECRET_KEY, { expiresIn: '1h' });
        res.json({ token, user: { id: user._id, username: user.username, role: user.roles } });
    } catch (error) {
        res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;
