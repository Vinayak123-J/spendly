const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protects a route: requires "Authorization: Bearer <token>"
module.exports = async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Please log in to continue' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ message: 'Session expired, please log in again' });
  }

  try {
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: 'Account no longer exists' });
    req.user = user;
    req.userId = user._id;
    next();
  } catch (err) {
    next(err);
  }
};
