const express = require('express');
const venuesRouter = require('./routes/venues');
const bookingsRouter = require('./routes/bookings');
const usersRouter = require('./routes/users');

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/venues', venuesRouter);
app.use('/bookings', bookingsRouter);
app.use('/users', usersRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

module.exports = app;
