const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
require('dotenv').config();

const app = express();


// CORS — allow localhost in dev, and your Render frontend URL in production.
// Set ALLOWED_ORIGIN=https://your-frontend.onrender.com in Render environment variables.
const allowedOrigins = [
    'http://localhost:5173',   // Vite default dev port
    'http://localhost:3000',
    process.env.ALLOWED_ORIGIN // Render frontend URL (set this in Render env vars)
].filter(Boolean); // removes undefined if env var not set

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (e.g. mobile apps, Postman, server-to-server)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS policy blocked: ${origin}`));
        }
    },
    credentials: true // Allow cookies/auth headers
}));
app.use(express.json()); // Allows server to accept JSON data

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
// Basic Route to test
app.get('/', (req, res) => {
    res.send('Grocery API is running...');
});

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected successfully'))
    .catch((err) => console.log('DB Connection Error: ', err));

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));