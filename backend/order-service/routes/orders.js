import express from 'express';
import { body, validationResult } from 'express-validator';
import Order from '../models/Order.js';
import { authenticateToken } from '../middleware/auth.js';
import { getCacheService } from '../utils/cache.js';
import { publishToQueue } from '../utils/messageQueue.js';
import logger from '../utils/logger.js';

const router = express.Router();

// Create new order
router.post('/',
  authenticateToken,
  [
    body('pharmacyId').notEmpty().withMessage('Pharmacy ID is required'),
    body('items').isArray({ min: 1 }).withMessage('At least one item required'),
    body('deliveryAddress').notEmpty().withMessage('Delivery address is required'),
    body('totalAmount').isFloat({ min: 0 }).withMessage('Invalid total amount')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const order = new Order({
        userId: req.user.userId,
        ...req.body,
        statusHistory: [{
          status: 'pending',
          timestamp: new Date(),
          notes: 'Order placed'
        }]
      });

      await order.save();

      // Publish order created event
      await publishToQueue('order.created', {
        orderId: order._id,
        orderNumber: order.orderNumber,
        userId: order.userId,
        pharmacyId: order.pharmacyId,
        totalAmount: order.totalAmount,
        items: order.items,
        timestamp: new Date()
      });

      logger.info(`Order created: ${order.orderNumber} for user ${req.user.userId}`);

      res.status(201).json(order);
    } catch (error) {
      logger.error('Create order error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Get user's orders
router.get('/user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, page = 1, limit = 20 } = req.query;

    // Verify user can only access their own orders
    if (req.user.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const cacheKey = `orders:user:${userId}:${status || 'all'}:${page}`;
    const cache = getCacheService();

    // Try cache
    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const query = { userId };
    if (status) {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Order.countDocuments(query)
    ]);

    const result = {
      orders,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    };

    // Cache for 1 minute
    await cache.set(cacheKey, result, 60);

    res.json(result);
  } catch (error) {
    logger.error('Get user orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get pharmacy's orders
router.get('/pharmacy/:pharmacyId', authenticateToken, async (req, res) => {
  try {
    const { pharmacyId } = req.params;
    const { status, page = 1, limit = 50 } = req.query;

    // Verify access
    if (req.user.role !== 'admin' && req.user.pharmacyId?.toString() !== pharmacyId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const query = { pharmacyId };
    if (status) {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Order.countDocuments(query)
    ]);

    res.json({
      orders,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    logger.error('Get pharmacy orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get order by ID
router.get('/:orderId', authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Verify access
    if (
      req.user.userId !== order.userId.toString() &&
      req.user.pharmacyId?.toString() !== order.pharmacyId.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(order);
  } catch (error) {
    logger.error('Get order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update order status
router.patch('/:orderId/status', authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, notes } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Verify access (only pharmacy or admin)
    if (req.user.role !== 'admin' && req.user.pharmacyId?.toString() !== order.pharmacyId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    order.status = status;
    order.statusHistory.push({
      status,
      timestamp: new Date(),
      notes
    });

    if (status === 'delivered') {
      order.actualDeliveryTime = new Date();
    }

    await order.save();

    // Invalidate cache
    const cache = getCacheService();
    await cache.delPattern(`orders:user:${order.userId}:*`);

    // Publish status update event
    await publishToQueue('order.status.updated', {
      orderId: order._id,
      orderNumber: order.orderNumber,
      userId: order.userId,
      status,
      timestamp: new Date()
    });

    logger.info(`Order ${order.orderNumber} status updated to ${status}`);

    res.json(order);
  } catch (error) {
    logger.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Assign delivery agent
router.patch('/:orderId/assign-agent', authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { deliveryAgentId } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.deliveryAgentId = deliveryAgentId;
    order.status = 'dispatched';
    order.statusHistory.push({
      status: 'dispatched',
      timestamp: new Date(),
      notes: `Assigned to delivery agent ${deliveryAgentId}`
    });

    await order.save();

    // Publish event
    await publishToQueue('order.agent.assigned', {
      orderId: order._id,
      orderNumber: order.orderNumber,
      deliveryAgentId,
      timestamp: new Date()
    });

    logger.info(`Order ${order.orderNumber} assigned to agent ${deliveryAgentId}`);

    res.json(order);
  } catch (error) {
    logger.error('Assign agent error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
