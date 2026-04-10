// FoodRush — middleware/auth.js
const jwt = require('jsonwebtoken');

// ??$$$ JWT verification middleware
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, iat, exp }
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(403).json({ success: false, error: 'Token has expired.' });
    }
    return res.status(401).json({ success: false, error: 'Invalid token.' });
  }
};

module.exports = verifyToken;
