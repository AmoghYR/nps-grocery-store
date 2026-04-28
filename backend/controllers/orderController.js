// backend/controllers/orderController.js
const Order = require('../models/Order');

// 1. Create Order (POS Counter)
exports.createOrder = async (req, res) => {
    try {
        const { orderItems, totalAmount, customerName } = req.body;

        const order = new Order({
            customerName: customerName || 'Walk-in Customer', // Save the typed name
            orderItems,
            totalAmount,
            status: 'Completed' // They are walking out the door with it
        });

        const savedOrder = await order.save();
        res.status(201).json({ message: 'Sale completed successfully!', order: savedOrder });
    } catch (error) {
        console.error("ORDER CREATION ERROR:", error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: 'Validation Error', error: error.message });
        }
        res.status(500).json({ message: 'Failed to process sale', error: error.message });
    }
};

// 2. Get ALL orders for the Admin Dashboard
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('orderItems.product'); // Populate everything for cart editing
            
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch orders', error: error.message });
    }
};

// ... keep updateOrderStatus at the bottom ...

// (Duplicate old getAllOrders function removed from here)

// 3. Update Order Status (Admin only)
exports.updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);
        
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        order.status = status;
        const updatedOrder = await order.save();
        
        res.status(200).json({ message: 'Order status updated!', order: updatedOrder });
    } catch (error) {
        console.error("ORDER STATUS UPDATE ERROR:", error);
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid data provided', error: error.message });
        }
        res.status(500).json({ message: 'Failed to update order', error: error.message });
    }
};

// 4. Delete an Order
exports.deleteOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });
        
        await Order.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Order deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete order', error: error.message });
    }
};

// 5. Update Order Details
exports.updateOrder = async (req, res) => {
    try {
        const { customerName, totalAmount, orderItems } = req.body;
        const order = await Order.findById(req.params.id);
        
        if (!order) return res.status(404).json({ message: 'Order not found' });
        
        if (customerName !== undefined) order.customerName = customerName;
        if (totalAmount !== undefined) order.totalAmount = totalAmount;
        if (orderItems !== undefined) order.orderItems = orderItems;

        const updatedOrder = await order.save();
        res.status(200).json({ message: 'Order details updated!', order: updatedOrder });
    } catch (error) {
        console.error("ORDER UPDATE ERROR:", error);
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid data provided', error: error.message });
        }
        res.status(500).json({ message: 'Failed to update order details', error: error.message });
    }
};