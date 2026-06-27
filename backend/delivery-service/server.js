import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import redis from 'redis';
import amqp from 'amqplib';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import logger from './utils/logger.js';
import { initCache } from './utils/cache.js';
import { initMessageQueue, consumeFromQueue } from './utils/messageQueue.js';
import deliveryRoutes from './routes/delivery.js';
import Delivery from './models/Delivery.js';
import DeliveryAgent from './models/DeliveryAgent.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003'],
    credentials: true
  }
});

const PORT = process.env.PORT || 3004;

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
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api/', limiter);

// Routes
app.use('/api/delivery', deliveryRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'delivery-service',
    timestamp: new Date().toISOString()
  });
});

// Socket.IO for real-time tracking
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);

  socket.on('track-order', (orderId) => {
    socket.join(`order-${orderId}`);
    logger.info(`Client tracking order: ${orderId}`);
  });

  socket.on('agent-location', async (data) => {
    const { agentId, latitude, longitude } = data;
    
    // Update active deliveries
    const deliveries = await Delivery.find({
      deliveryAgentId: agentId,
      status: 'in-transit'
    });

    deliveries.forEach(delivery => {
      io.to(`order-${delivery.orderId}`).emit('location-update', {
        latitude,
        longitude,
        timestamp: new Date()
      });
    });
  });

  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

// Listen to order assignment events
const setupEventListeners = async () => {
  await consumeFromQueue('order.agent.assigned', async (message) => {
    try {
      const { orderId, orderNumber, deliveryAgentId } = message;

      // Create delivery record
      const delivery = new Delivery({
        orderId,
        orderNumber,
        deliveryAgentId,
        status: 'assigned'
      });

      await delivery.save();

      // Update agent
      await DeliveryAgent.findByIdAndUpdate(deliveryAgentId, {
        $push: { activeDeliveries: delivery._id },
        status: 'busy'
      });

      logger.info(`Delivery created for order ${orderNumber}`);
    } catch (error) {
      logger.error('Order assignment handler error:', error);
    }
  });
};

// Error handling
app.use((err, req, res, next) => {
  logger.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// Initialize services and start server
const startServer = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    logger.info('Connected to MongoDB');

    // Connect to Redis
    const redisClient = redis.createClient({
      url: process.env.REDIS_URL
    });
    
    redisClient.on('error', (err) => logger.error('Redis Client Error', err));
    await redisClient.connect();
    logger.info('Connected to Redis');
    initCache(redisClient);

    // Connect to RabbitMQ
    const connection = await amqp.connect(process.env.RABBITMQ_URL);
    const channel = await connection.createChannel();
    logger.info('Connected to RabbitMQ');
    initMessageQueue(channel);

    // Setup event listeners
    await setupEventListeners();

    // Start Express server
    httpServer.listen(PORT, () => {
      logger.info(`Delivery Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  await mongoose.connection.close();
  process.exit(0);
});

startServer();
