// backend/routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const { createOrder, getAllOrders, updateOrderStatus, updateOrder, deleteOrder } = require('../controllers/orderController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// User Route: Place an order
router.post('/', verifyToken, createOrder);

// Admin Routes: Manage orders
router.get('/all', verifyToken, isAdmin, getAllOrders);
router.get('/', verifyToken, isAdmin, getAllOrders); // Fallback for /api/orders
router.put('/:id/status', verifyToken, isAdmin, updateOrderStatus);
router.put('/:id', verifyToken, isAdmin, updateOrder);
router.delete('/:id', verifyToken, isAdmin, deleteOrder);

module.exports = router;    