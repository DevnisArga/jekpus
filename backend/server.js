require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
// Database connection
require('./src/config/db');

const app = express();
const PORT = process.env.PORT || 5050;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads if any
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const authRoutes = require('./src/routes/authRoutes');
const zoneRoutes = require('./src/routes/zoneRoutes');
const driverRoutes = require('./src/routes/driverRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const disputeRoutes = require('./src/routes/disputeRoutes');
const withdrawalRoutes = require('./src/routes/withdrawalRoutes');
const walletRoutes = require('./src/routes/walletRoutes');
const reportRoutes = require('./src/routes/reportRoutes');
const auditRoutes = require('./src/routes/auditRoutes');
const aiRoutes = require('./src/routes/aiRoutes');

app.use('/api/auth', authRoutes);
app.use('/api', zoneRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/disputes', disputeRoutes);
app.use('/api/withdrawals', withdrawalRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/audit-logs', auditRoutes);
app.use('/api/ai', aiRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    app: 'PusJek API Server',
    version: '1.0.0',
    time: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 PusJek Backend Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
});
