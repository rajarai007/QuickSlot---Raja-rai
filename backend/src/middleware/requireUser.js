const mongoose = require('mongoose');
const User = require('../models/User');

// Light auth as allowed by the brief: the app sends X-User-Id with the id of
// one of the seeded users. No tokens, no sessions.
async function requireUser(req, res, next) {
  try {
    const userId = req.get('X-User-Id');
    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({ error: 'X-User-Id header with a valid user id is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(401).json({ error: 'Unknown user' });
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = requireUser;
