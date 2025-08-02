const redis = require('redis');

const redisClient = redis.createClient({
  url: 'redis://localhost:6379', // No password needed for local dev
});

redisClient.on('error', (err) => console.error('❌ Redis error:', err));
redisClient.on('connect', () => console.log('🔌 Connected to Redis'));

(async () => {
  try {
    await redisClient.connect();
  } catch (error) {
    console.error('❌ Redis connection failed:', error);
  }
})();

module.exports = redisClient;
