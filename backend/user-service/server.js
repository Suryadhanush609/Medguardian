import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createClient } from 'redis';
import amqp from 'amqplib';
import authRoutes from './routes/auth.js';
import logger from './utils/logger.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Global variables for connections
let redisClient;
let rabbitmqConnection;
let rabbitmqChannel;

// Connect to databases
async function connectDatabases() {
  try {
    // MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/medguardian_users');
    logger.info('MongoDB connected');

    // Redis
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379'
    });
    redisClient.on('error', (err) => logger.error('Redis Error:', err));
    await redisClient.connect();
    logger.info('Redis connected');

    // RabbitMQ
    rabbitmqConnection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
    rabbitmqChannel = await rabbitmqConnection.createChannel();
    logger.info('RabbitMQ connected');

    // Make connections available globally
    app.set('redisClient', redisClient);
    app.set('rabbitmqChannel', rabbitmqChannel);
    
  } catch (error) {
    logger.error('Database connection error:', error);
    process.exit(1);
  }
}

// Routes
app.use('/api/auth', authRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    service: 'user-service',
    timestamp: new Date().toISOString()
  });
});

// Error handler
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, closing connections...');
  await mongoose.connection.close();
  await redisClient.quit();
  await rabbitmqChannel.close();
  await rabbitmqConnection.close();
  process.exit(0);
});

// Start server 
async function startServer() {
  await connectDatabases();
  
  app.listen(PORT, () => {
    logger.info(`User service listening on port ${PORT}`);
  });
}

startServer().catch((error) => {
  logger.error('Failed to start server:', error);
  process.exit(1);
});
