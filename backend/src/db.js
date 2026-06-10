const mongoose = require('mongoose');
const User = require('./models/User');
const Venue = require('./models/Venue');
const Booking = require('./models/Booking');

async function connect() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/quickslot';
  await mongoose.connect(uri);

  // Make sure the unique slot index exists before we take any traffic --
  // the whole double-booking guarantee depends on it.
  await Booking.init();

  await seed();
}

async function seed() {
  const venueCount = await Venue.countDocuments();
  if (venueCount > 0) return;

  await User.create([{ name: 'Raja' }, { name: 'Priya' }, { name: 'Arjun' }]);

  await Venue.create([
    { name: 'Smash Arena', sport: 'Badminton', location: 'Koramangala', openHour: 6, closeHour: 22 },
    { name: 'Net Zone', sport: 'Badminton', location: 'Indiranagar', openHour: 6, closeHour: 22 },
    { name: 'Green Turf', sport: 'Football', location: 'HSR Layout', openHour: 6, closeHour: 22 },
    { name: 'PowerPlay Grounds', sport: 'Cricket', location: 'Whitefield', openHour: 6, closeHour: 22 },
  ]);

  console.log('Database seeded with 3 users and 4 venues');
}

module.exports = { connect };
