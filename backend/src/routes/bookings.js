const express = require('express');
const mongoose = require('mongoose');
const Venue = require('../models/Venue');
const Booking = require('../models/Booking');
const requireUser = require('../middleware/requireUser');
const { isValidDate } = require('../lib/slots');

const router = express.Router();

router.post('/', requireUser, async (req, res, next) => {
  try {
    const { venueId, date, startHour } = req.body || {};

    if (!venueId || !mongoose.isValidObjectId(venueId)) {
      return res.status(400).json({ error: 'venueId is required and must be a valid id' });
    }
    if (!isValidDate(date)) {
      return res.status(400).json({ error: 'date is required in YYYY-MM-DD format' });
    }
    if (!Number.isInteger(startHour)) {
      return res.status(400).json({ error: 'startHour is required and must be an integer' });
    }

    const venue = await Venue.findById(venueId);
    if (!venue) {
      return res.status(404).json({ error: 'Venue not found' });
    }
    if (startHour < venue.openHour || startHour >= venue.closeHour) {
      return res.status(400).json({
        error: `startHour must be between ${venue.openHour} and ${venue.closeHour - 1} for this venue`,
      });
    }

    const today = new Date().toISOString().slice(0, 10);
    if (date < today) {
      return res.status(400).json({ error: 'Cannot book a slot in the past' });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      venueId: venue._id,
      slotDate: date,
      startHour,
    });

    res.status(201).json(toBookingJson(booking, venue));
  } catch (err) {
    // Duplicate key on the partial unique index = someone else won the slot.
    if (err.code === 11000) {
      return res.status(409).json({ error: 'This slot has just been booked by someone else' });
    }
    next(err);
  }
});

router.delete('/:id', requireUser, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking || booking.status === 'cancelled') {
      return res.status(404).json({ error: 'Booking not found' });
    }
    if (!booking.userId.equals(req.user._id)) {
      return res.status(403).json({ error: 'You can only cancel your own bookings' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

function toBookingJson(booking, venue) {
  return {
    id: booking._id,
    venue: {
      id: venue._id,
      name: venue.name,
      sport: venue.sport,
      location: venue.location,
    },
    date: booking.slotDate,
    startHour: booking.startHour,
    status: booking.status,
  };
}

module.exports = router;
