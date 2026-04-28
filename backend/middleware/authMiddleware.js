// backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const authHeader = req.header('Authorization');
    if (!authHeader) return res.status(401).json({ message: 'Access Denied.' });

    try {
        const token = authHeader.split(' ')[1];
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified;
        next();
    } catch (error) {
        console.error("TOKEN VERIFICATION ERROR:", error.message);
        res.status(400).json({ message: 'Invalid Token.' });
    }
};

// ADD THIS NEW MIDDLEWARE
const isAdmin = (req, res, next) => {
    // req.user is populated by verifyToken
    if (req.user && req.user.role === 'admin') {
        next(); // They are an admin, let them pass
    } else {
        res.status(403).json({ message: 'Access Denied. Admins only.' });
    }
};

module.exports = { verifyToken, isAdmin };