const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account has been deactivated by admin' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (user && user.isActive) {
      req.user = user;
    }
  } catch (err) {
    // Ignore invalid optional token
  }
  next();
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied for your role' });
  }
  next();
};

const requireApprovedSeller = (req, res, next) => {
  if (req.user.role === 'admin') return next();
  if (req.user.role !== 'seller') {
    return res.status(403).json({ message: 'Seller role required' });
  }
  if (req.user.sellerStatus !== 'approved') {
    return res.status(403).json({
      message:
        req.user.sellerStatus === 'rejected'
          ? 'Your seller application was rejected by the admin.'
          : 'Your seller account is pending admin approval before listing products.',
    });
  }
  next();
};

module.exports = { protect, optionalAuth, authorize, requireApprovedSeller };
