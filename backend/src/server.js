const app = require('./app');
const { connect } = require('./db');

const PORT = process.env.PORT || 3000;

connect()
  .then(() => {
    // 0.0.0.0 so phones on the same wifi can reach the API during the demo.
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`QuickSlot API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
