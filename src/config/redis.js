const redis = require('redis');

let client = null;

const connectRedis = async () => {
  try {
    console.log('Connecting to Redis at:', process.env.REDIS_URL);
    
    client = redis.createClient({
      url: process.env.REDIS_URL
    });

    client.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });

    client.on('connect', () => {
      console.log('Redis connected successfully');
    });

    await client.connect();
    console.log('Redis connection complete');
    return client;
  } catch (error) {
    console.error('FATAL: Redis connection failed:', error);
    console.error('Error details:', error.message);
    throw error;
  }
};

const getRedisClient = () => {
  if (!client) {
    throw new Error('Redis client not initialized');
  }
  return client;
};

module.exports = { connectRedis, getRedisClient };