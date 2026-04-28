// backend/models/Order.js
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    // REMOVE the user ObjectId line and replace it with this:
    customerName: { type: String, default: 'Walk-in Customer' }, 
    
    orderItems: [
        {
            product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
            quantity: { type: Number, required: true }
        }
    ],
    totalAmount: { type: Number, required: true },
    status: { type: String, default: 'Completed' }, // Default to Completed for counter sales!
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);