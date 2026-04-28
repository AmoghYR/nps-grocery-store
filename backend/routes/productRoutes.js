// backend/routes/productRoutes.js
const express = require('express');
const router = express.Router();
const { createProduct, getAllProducts, updateProduct, deleteProduct } = require('../controllers/productController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware'); // Import security

// Public Route
router.get('/', getAllProducts);

// Protected Admin Routes
router.post('/', verifyToken, isAdmin, createProduct);
router.put('/:id', verifyToken, isAdmin, updateProduct);
router.delete('/:id', verifyToken, isAdmin, deleteProduct); 

module.exports = router;