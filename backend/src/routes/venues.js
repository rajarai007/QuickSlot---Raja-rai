const express = require('express');
const mongoose = require('mongoose');
const Venue = require('../models/Venue');
const Booking = require('../models/Booking');
const { hourLabel, isValidDate } = require('../lib/slots');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const venues = await Venue.find().sort({ name: 1 });
    res.json(venues);
  } catch (err) {
    next(err);
  }
});

router.get('/:id/slots', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Venue not found' });
    }
    const venue = await Venue.findById(req.params.id);
    if (!venue) {
      return res.status(404).json({ error: 'Venue not found' });
    }

    const date = req.query.date;
    if (!isValidDate(date)) {
      return res.status(400).json({ error: 'date query param is required in YYYY-MM-DD format' });
    }

    const bookings = await Booking.find({
      venueId: venue._id,
      slotDate: date,
      status: 'confirmed',
    });
    const bookedByHour = new Map(bookings.map((b) => [b.startHour, String(b.userId)]));

    // The app may pass X-User-Id here so it can highlight the user's own slots.
    const requesterId = req.get('X-User-Id');

    const slots = [];
    for (let hour = venue.openHour; hour < venue.closeHour; hour++) {
      const bookedBy = bookedByHour.get(hour);
      slots.push({
        startHour: hour,
        label: hourLabel(hour),
        status: bookedBy ? 'booked' : 'available',
        isMine: bookedBy != null && bookedBy === requesterId,
      });
    }

    res.json({ venueId: venue._id, date, slots });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
