import redis from 'redis';

let redisClient = null;

export const getCacheService = () => {
  if (!redisClient) {
    throw new Error('Redis client not initialized');
  }
  
  return {
    get: async (key) => {
      try {
        const data = await redisClient.get(key);
        return data ? JSON.parse(data) : null;
      } catch (error) {
        console.error('Cache get error:', error);
        return null;
      }
    },
    
    set: async (key, value, ttl = 3600) => {
      try {
        await redisClient.setEx(key, ttl, JSON.stringify(value));
        return true;
      } catch (error) {
        console.error('Cache set error:', error);
        return false;
      }
    },
    
    del: async (key) => {
      try {
        await redisClient.del(key);
        return true;
      } catch (error) {
        console.error('Cache delete error:', error);
        return false;
      }
    },
    
    delPattern: async (pattern) => {
      try {
        const keys = await redisClient.keys(pattern);
        if (keys.length > 0) {
          await redisClient.del(keys);
        }
        return true;
      } catch (error) {
        console.error('Cache delete pattern error:', error);
        return false;
      }
    }
  };
};

export const initCache = (client) => {
  redisClient = client;
};
