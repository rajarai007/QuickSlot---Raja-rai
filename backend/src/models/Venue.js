const mongoose = require('mongoose');

const venueSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  sport: { type: String, required: true },
  location: { type: String, required: true },
  openHour: { type: Number, required: true, min: 0, max: 23 },
  closeHour: { type: Number, required: true, min: 1, max: 24 },
});

module.exports = mongoose.model('Venue', venueSchema);
