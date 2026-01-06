require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { connectRedis } = require('./config/redis');
const analyticsRoutes = require('./routes/analytics');

const app = express();
const PORT = process.env.PORT || 3006;  // Make sure this is HERE, before startServer

app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/analytics', analyticsRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Analytics Service API', version: '1.0.0' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const startServer = async () => {
  console.log('Starting Analytics Service...');
  console.log('Environment:', process.env.NODE_ENV);
  console.log('Port:', PORT);
  console.log('Redis URL:', process.env.REDIS_URL);
  
  try {
    console.log('Attempting Redis connection...');
    await connectRedis();
    console.log('Redis connection successful!');
    
    app.listen(PORT, () => {
      console.log(`Analytics Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error('FATAL ERROR - Failed to start server:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
};

console.log('About to call startServer...');
startServer();
console.log('startServer called');