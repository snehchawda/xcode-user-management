require('dotenv').config();
const app = require('./app');
const { connectDB, sequelize  } = require('./config/db');
const User = require('./models/User');

const PORT = process.env.PORT || 5000;

// Connect to DB and start server
connectDB().then(async () => {
  try {
    await sequelize.sync({ alter: true }); // sync DB schema
    console.log('📦 Models synced to DB');
  } catch (err) {
    console.error('❌ Error syncing models:', err);
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
});

// connectDB().then(() => {
//   app.listen(PORT, () => {
//     console.log(`🚀 Server running on http://localhost:${PORT}`);
//   });
// });
