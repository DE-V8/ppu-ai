require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const { generalLimiter } = require('./middleware/rateLimiter');

const aiRoutes = require('./routes/ai');
const servicesRoutes = require('./routes/services');
const walletRoutes = require('./routes/wallet');

const app = express();

// Connect to database
connectDB();

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json({ limit: '10kb' })); // Payload limit
app.use(generalLimiter);

// Routes
app.use('/api/ai', aiRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/wallet', walletRoutes);

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something broke!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
