// Small fixed-window limiter, kept in memory (enough for a single server instance)
module.exports = ({ max, windowMs }) => {
  const hits = new Map();
  setInterval(() => hits.clear(), windowMs).unref();

  return (req, res, next) => {
    const count = (hits.get(req.ip) || 0) + 1;
    hits.set(req.ip, count);
    if (count <= max) return next();
    const message = 'Too many requests. Please wait a few minutes and try again.';
    res.status(429).json({ success: false, message, error: message });
  };
};
