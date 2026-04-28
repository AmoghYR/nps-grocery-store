// backend/models/Product.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    stockQuantity: {
        type: Number,
        required: true,
        default: 0
    },
    imageUrl: {
        type: String,
        required: true // We will store the web link here
    },
    requiresWeight: {
        type: Boolean,
        default: false // Checkbox for weight toggle
    }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);