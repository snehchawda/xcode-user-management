const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const session = require('express-session');
const passport = require('passport');
require('./config/passport');

const app = express();

// Session middleware (Passport)
app.use(
  session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);

app.use('/uploads', express.static('uploads'));

// Passport
app.use(passport.initialize());
app.use(passport.session());


// Health check route
app.get('/', (req, res) => {
  res.status(200).json({ message: 'API is running 🚀' });
});

module.exports = app;
