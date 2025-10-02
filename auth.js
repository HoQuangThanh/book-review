// auth.js
const jwt = require('jsonwebtoken');
const SECRET = 'replace_with_a_strong_secret_123!'; // change in production

function generateToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '2h' });
}

function verifyTokenMiddleware(req, res, next) {
  // Token may be provided in Authorization header as: Bearer <token>
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  if (!token) return res.status(401).json({ message: 'Missing auth token' });

  try {
    const payload = jwt.verify(token, SECRET);
    req.user = payload; // contains username
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = { generateToken, verifyTokenMiddleware, SECRET };
