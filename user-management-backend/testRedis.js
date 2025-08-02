// testRedis.js
const redis = require('redis');

const client = redis.createClient({
  url: 'redis://localhost:6379',
});

client.on('connect', () => console.log('✅ Redis connected'));
client.on('error', (err) => console.log('❌ Redis error', err));

(async () => {
  await client.connect();
  await client.set('testKey', 'Hello Redis!');
  const value = await client.get('testKey');
  console.log('Value from Redis:', value);
  await client.quit();
})();
