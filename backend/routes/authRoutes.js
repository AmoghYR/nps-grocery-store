// backend/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { register, login, createAdmin, getAdmins, updateAdmin, deleteAdmin } = require('../controllers/authController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware'); // Import middlewares 

// Public Routes
router.post('/register', register);
router.post('/login', login);

// Protected Admin Route
router.post('/create-admin', verifyToken, isAdmin, createAdmin);
router.get('/admins', verifyToken, isAdmin, getAdmins);
router.put('/admins/:id', verifyToken, isAdmin, updateAdmin);
router.delete('/admins/:id', verifyToken, isAdmin, deleteAdmin);

module.exports = router;