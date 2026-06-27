import logger from '../utils/logger.js';

// Generic cache wrapper
export class CacheService {
  constructor(redisClient) {
    this.client = redisClient;
    this.defaultTTL = 3600; // 1 hour default
  }

  // Set value in cache
  async set(key, value, ttl = this.defaultTTL) {
    try {
      const serialized = JSON.stringify(value);
      await this.client.setEx(key, ttl, serialized);
      logger.debug(`Cache SET: ${key}`);
      return true;
    } catch (error) {
      logger.error(`Cache SET error for key ${key}:`, error);
      return false;
    }
  }

  // Get value from cache
  async get(key) {
    try {
      const data = await this.client.get(key);
      if (!data) {
        logger.debug(`Cache MISS: ${key}`);
        return null;
      }
      logger.debug(`Cache HIT: ${key}`);
      return JSON.parse(data);
    } catch (error) {
      logger.error(`Cache GET error for key ${key}:`, error);
      return null;
    }
  }

  // Delete from cache
  async del(key) {
    try {
      await this.client.del(key);
      logger.debug(`Cache DEL: ${key}`);
      return true;
    } catch (error) {
      logger.error(`Cache DEL error for key ${key}:`, error);
      return false;
    }
  }

  // Delete keys by pattern
  async delPattern(pattern) {
    try {
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(keys);
        logger.debug(`Cache DEL pattern: ${pattern} (${keys.length} keys)`);
      }
      return true;
    } catch (error) {
      logger.error(`Cache DEL pattern error for ${pattern}:`, error);
      return false;
    }
  }

  // Check if key exists
  async exists(key) {
    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error(`Cache EXISTS error for key ${key}:`, error);
      return false;
    }
  }

  // Set with expiry
  async setWithExpiry(key, value, seconds) {
    return this.set(key, value, seconds);
  }

  // Increment counter
  async increment(key, by = 1) {
    try {
      const result = await this.client.incrBy(key, by);
      return result;
    } catch (error) {
      logger.error(`Cache INCREMENT error for key ${key}:`, error);
      return null;
    }
  }

  // Get or set pattern (cache-aside)
  async getOrSet(key, fetchFunction, ttl = this.defaultTTL) {
    // Try to get from cache first
    let data = await this.get(key);
    
    if (data !== null) {
      return data;
    }
    
    // If not in cache, fetch data
    try {
      data = await fetchFunction();
      await this.set(key, data, ttl);
      return data;
    } catch (error) {
      logger.error(`Cache getOrSet error for key ${key}:`, error);
      throw error;
    }
  }
}
