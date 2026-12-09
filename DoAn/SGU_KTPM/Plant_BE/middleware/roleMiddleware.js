// Chạy sau verifyToken: req.user đã có { id, email, role }.
exports.requireRole = (...allowed) => (req, res, next) => {
  if (!req.user || !allowed.includes(req.user.role)) {
    return res.status(403).json({ msg: 'Forbidden: insufficient permissions' });
  }
  next();
};
