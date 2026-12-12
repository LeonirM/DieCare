const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const authRoutes = require('./routes/auth.routes');
const profileRoutes = require('./routes/profile.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const bloodSugarRoutes = require('./routes/bloodSugar.routes');
const medicationRoutes = require('./routes/medication.routes');
const insulinRoutes = require('./routes/insulin.routes');
const reminderRoutes = require('./routes/reminder.routes');
const dietRoutes = require('./routes/diet.routes');
const aiRoutes = require('./routes/ai.routes');
const healthScoreRoutes = require('./routes/healthScore.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const reportRoutes = require('./routes/report.routes');
const reportController = require('./controllers/report.controller');
const logsRoutes = require('./routes/logs.routes');
const exerciseRoutes = require('./routes/exercise.routes');
const notificationRoutes = require('./routes/notification.routes');
const smartwatchRoutes = require('./routes/smartwatch.routes');
const errorHandler = require('./middlewares/error.middleware');


const app = express();


// Middlewares
app.use(cors({
  origin: env.clientUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'DiaCare AI API is active and healthy',
    timestamp: new Date().toISOString(),
  });
});

const mongoose = require('mongoose');

// Database Connection Check Middleware
app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database connection is not ready. Please ensure your IP address is whitelisted in MongoDB Atlas (Network Access -> 0.0.0.0/0) and credentials in backend/.env are valid.',
    });
  }
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/blood-sugar', bloodSugarRoutes);
app.use('/api/medications', medicationRoutes);
app.use('/api/insulin', insulinRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/diet', dietRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api', aiRoutes);
app.use('/api/health-score', healthScoreRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reports', reportRoutes);
app.get('/api/timeline', reportController.getTimeline);
app.use('/api/exercise', exerciseRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/watch', smartwatchRoutes);
app.use('/api', logsRoutes);



// Central Error Middleware
app.use(errorHandler);

module.exports = app;
