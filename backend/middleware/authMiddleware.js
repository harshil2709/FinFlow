const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Never fall back to a secret that is published in the source code. Without JWT_SECRET, derive a
// stable one from the (private) database URI, or use a random one for local development.
const resolveSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  console.warn('⚠️  JWT_SECRET is not set. Set it in the environment.');
  if (process.env.MONGODB_URI) {
    return crypto.createHash('sha256').update(`finflow-jwt:${process.env.MONGODB_URI}`).digest('hex');
  }
  return crypto.randomBytes(32).toString('hex');
};

const JWT_SECRET = resolveSecret();

const protect = (req, res, next) => {
  const header = req.headers.authorization;

  // No token at all means guest mode
  if (!header) {
    req.user = { id: 'guest_user_id', name: 'Guest User', email: 'guest@finflow.app' };
    return next();
  }

  // A bad or expired token is an error, not a silent switch to the shared guest data
  try {
    req.user = jwt.verify(header.replace(/^Bearer\s+/i, ''), JWT_SECRET);
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Your session has expired. Please sign in again.' });
  }
};

module.exports = { protect, JWT_SECRET };
