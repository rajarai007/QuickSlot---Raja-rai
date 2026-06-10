const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Booking = require('../models/Booking');
const { hourLabel } = require('../lib/slots');

const router = express.Router();

// Used by the app's login screen to pick a user.
router.get('/', async (req, res, next) => {
  try {
    const users = await User.find().sort({ name: 1 });
    res.json(users);
  } catch (err) {
    next(err);
  }
});

router.get('/:id/bookings', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'User not found' });
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const bookings = await Booking.find({ userId: user._id, status: 'confirmed' })
      .sort({ slotDate: 1, startHour: 1 })
      .populate('venueId');

    res.json(
      bookings.map((b) => ({
        id: b._id,
        venue: {
          id: b.venueId._id,
          name: b.venueId.name,
          sport: b.venueId.sport,
          location: b.venueId.location,
        },
        date: b.slotDate,
        startHour: b.startHour,
        label: hourLabel(b.startHour),
        status: b.status,
      }))
    );
  } catch (err) {
    next(err);
  }
});

module.exports = router;
