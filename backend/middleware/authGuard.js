const jwt = require('jsonwebtoken');

module.exports = function authGuard(req, res, next) {
  const match = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') || '');
  if (match) {
    try {
      const { id, role } = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
      req.user = { id, role };
      return next();
    } catch {
      // Missing, invalid and expired sessions have the same client response.
    }
  }
  return res.status(401).json({ success: false, message: 'Please sign in again.' });
};
