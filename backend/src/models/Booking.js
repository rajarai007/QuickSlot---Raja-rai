const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue', required: true },
    slotDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    startHour: { type: Number, required: true, min: 0, max: 23 },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  },
  { timestamps: true }
);

// Only one *confirmed* booking may exist per slot. If two users insert at the
// same instant, MongoDB accepts one and rejects the other with a duplicate-key
// error (E11000), which the route maps to 409. Cancelled bookings fall outside
// the partial filter, so cancelling frees the slot.
bookingSchema.index(
  { venueId: 1, slotDate: 1, startHour: 1 },
  { unique: true, partialFilterExpression: { status: 'confirmed' } }
);

module.exports = mongoose.model('Booking', bookingSchema);
