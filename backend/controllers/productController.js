// backend/controllers/productController.js
const Product = require('../models/Product');

// 1. Create a new product (Admin only)
exports.createProduct = async (req, res) => {
    try {
        const { name, description, price, category, stockQuantity, imageUrl, requiresWeight } = req.body;

        const product = new Product({
            name,
            description,
            price,
            category,
            stockQuantity,
            imageUrl,
            requiresWeight
        });

        await product.save();
        res.status(201).json({ message: 'Product created successfully', product });
    } catch (error) {
        res.status(500).json({ message: 'Failed to create product', error: error.message });
    }
};

// 2. Get all products (Public)
exports.getAllProducts = async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch products', error: error.message });
    }
};

// backend/controllers/productController.js
// ... keep your existing createProduct and getAllProducts functions ...

// 3. Update an existing product (Admin only)
exports.updateProduct = async (req, res) => {
    try {
        // Find the product by the ID in the URL and update it with the new data
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true } // This tells MongoDB to return the newly updated item
        );

        if (!updatedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.status(200).json({ message: 'Product updated successfully', product: updatedProduct });
    } catch (error) {
        res.status(500).json({ message: 'Failed to update product', error: error.message });
    }
};

// backend/controllers/productController.js
// ... keep your existing create, getAll, and update functions ...

// 4. Delete a product (Admin only)
exports.deleteProduct = async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(req.params.id);

        if (!deletedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete product', error: error.message });
    }
};