// backend/controllers/authController.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. PUBLIC REGISTER (Forces role to 'user')
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body; 
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = new User({
            name,
            email,
            password: hashedPassword,
            role: 'user' // SECURED: Hardcoded so public users can never be admins
        });

        await user.save();
        res.status(201).json({ message: 'User created successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// 2. ADMIN CREATING ANOTHER ADMIN (Protected Route)
exports.createAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = new User({
            name,
            email,
            password: hashedPassword,
            role: 'admin' // SECURED: Only the protected route can do this
        });

        await user.save();
        res.status(201).json({ message: 'New Admin created successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// 3. LOGIN (Restored!)
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role }, 
            process.env.JWT_SECRET, 
            { expiresIn: '7d' } 
        );

        res.json({
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        console.log("LOGIN CRASH REASON:", error); // <-- ADD THIS LINE
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// 4. GET ALL ADMINS
exports.getAdmins = async (req, res) => {
    try {
        const admins = await User.find({ role: 'admin' }).select('-password').sort({ createdAt: -1 });
        res.json(admins);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// 5. UPDATE ADMIN
exports.updateAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const adminId = req.params.id;

        const admin = await User.findById(adminId);
        if (!admin) return res.status(404).json({ message: 'Admin not found' });
        if (admin.role !== 'admin') return res.status(400).json({ message: 'Can only update admins' });

        if (email !== admin.email) {
            const existingEmail = await User.findOne({ email });
            if (existingEmail) return res.status(400).json({ message: 'Email already exists' });
        }

        admin.name = name;
        admin.email = email;

        if (password && password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            admin.password = await bcrypt.hash(password, salt);
        }

        await admin.save();
        res.json({ message: 'Admin updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// 6. DELETE ADMIN
exports.deleteAdmin = async (req, res) => {
    try {
        const adminId = req.params.id;
        
        if (req.user && req.user.id === adminId) {
            return res.status(400).json({ message: 'You cannot delete your own account while logged in.' });
        }

        const admin = await User.findById(adminId);
        if (!admin) return res.status(404).json({ message: 'Admin not found' });
        if (admin.role !== 'admin') return res.status(400).json({ message: 'Can only delete admins' });

        await User.findByIdAndDelete(adminId);
        res.json({ message: 'Admin deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};