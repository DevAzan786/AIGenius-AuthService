const jwt = require('jsonwebtoken');
const User = require('../models/User');


// Authentication Middleware
// Verifies the JWT Access Token in the Authorization header

const protect = async (req, res, next) => {

  try {
    let token;

    // Read authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'You are not logged in. Please provide a valid Bearer token.'
      });
    }

    // Verify JWT signature using access secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Verify user still exists in database
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.'
      });
    }

    // Attach user model payload to request object
    req.user = currentUser;
    next();
  } catch (error) {

    next(error);
  }
};


const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access restricted. Required role: [${roles.join(' or ')}]. Your role: ${req.user ? req.user.role : 'Guest'}`
      });
    }
    next();
  };
};


module.exports = {
  protect,
  restrictTo
};
