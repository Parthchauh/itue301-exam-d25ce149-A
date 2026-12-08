module.exports = (...roles) => (req, res, next) => {
  if (roles.includes(req.user.role)) return next();
  return res.status(403).json({ success: false, message: 'Your role cannot perform this action.' });
};
