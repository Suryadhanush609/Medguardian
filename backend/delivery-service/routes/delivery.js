import express from 'express';
import Delivery from '../models/Delivery.js';
import DeliveryAgent from '../models/DeliveryAgent.js';
import { authenticateToken } from '../middleware/auth.js';
import { getCacheService } from '../utils/cache.js';
import { publishToQueue } from '../utils/messageQueue.js';
import logger from '../utils/logger.js';

const router = express.Router();

// Get delivery by order ID
router.get('/order/:orderId', authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.params;

    const delivery = await Delivery.findOne({ orderId })
      .populate('deliveryAgentId', 'name phone vehicleType vehicleNumber');

    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }

    res.json(delivery);
  } catch (error) {
    logger.error('Get delivery error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get agent's deliveries
router.get('/agent/:agentId', authenticateToken, async (req, res) => {
  try {
    const { agentId } = req.params;
    const { status } = req.query;

    // Verify agent can only access their own deliveries
    if (req.user.userId !== agentId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const query = { deliveryAgentId: agentId };
    if (status) {
      query.status = status;
    }

    const deliveries = await Delivery.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(deliveries);
  } catch (error) {
    logger.error('Get agent deliveries error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update delivery status
router.patch('/:deliveryId/status', authenticateToken, async (req, res) => {
  try {
    const { deliveryId } = req.params;
    const { status, location, deliveryProof } = req.body;

    const delivery = await Delivery.findById(deliveryId);

    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }

    // Verify agent
    if (req.user.userId !== delivery.deliveryAgentId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    delivery.status = status;

    if (status === 'picked-up') {
      delivery.pickedUpAt = new Date();
    }

    if (status === 'delivered') {
      delivery.deliveredAt = new Date();
      if (deliveryProof) {
        delivery.deliveryProof = deliveryProof;
      }

      // Update agent stats
      await DeliveryAgent.findByIdAndUpdate(
        delivery.deliveryAgentId,
        {
          $inc: { completedDeliveries: 1 },
          $pull: { activeDeliveries: delivery._id },
          status: 'available'
        }
      );
    }

    if (location) {
      delivery.currentLocation = {
        latitude: location.latitude,
        longitude: location.longitude,
        updatedAt: new Date()
      };

      delivery.route.push({
        latitude: location.latitude,
        longitude: location.longitude,
        timestamp: new Date()
      });
    }

    await delivery.save();

    // Publish event
    await publishToQueue('delivery.status.updated', {
      deliveryId: delivery._id,
      orderId: delivery.orderId,
      orderNumber: delivery.orderNumber,
      status,
      location: delivery.currentLocation,
      timestamp: new Date()
    });

    logger.info(`Delivery ${deliveryId} status updated to ${status}`);

    res.json(delivery);
  } catch (error) {
    logger.error('Update delivery status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update agent location
router.post('/agent/:agentId/location', authenticateToken, async (req, res) => {
  try {
    const { agentId } = req.params;
    const { latitude, longitude } = req.body;

    // Verify agent
    if (req.user.userId !== agentId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await DeliveryAgent.findByIdAndUpdate(agentId, {
      currentLocation: {
        latitude,
        longitude,
        updatedAt: new Date()
      }
    });

    // Update active deliveries location
    await Delivery.updateMany(
      { deliveryAgentId: agentId, status: 'in-transit' },
      {
        $set: {
          'currentLocation.latitude': latitude,
          'currentLocation.longitude': longitude,
          'currentLocation.updatedAt': new Date()
        },
        $push: {
          route: { latitude, longitude, timestamp: new Date() }
        }
      }
    );

    res.json({ message: 'Location updated' });
  } catch (error) {
    logger.error('Update location error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update agent status
router.patch('/agent/:agentId/status', authenticateToken, async (req, res) => {
  try {
    const { agentId } = req.params;
    const { status } = req.body;

    // Verify agent
    if (req.user.userId !== agentId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const agent = await DeliveryAgent.findByIdAndUpdate(
      agentId,
      { status },
      { new: true }
    );

    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    logger.info(`Agent ${agentId} status updated to ${status}`);

    res.json(agent);
  } catch (error) {
    logger.error('Update agent status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Rate delivery
router.post('/:deliveryId/rate', authenticateToken, async (req, res) => {
  try {
    const { deliveryId } = req.params;
    const { stars, feedback } = req.body;

    const delivery = await Delivery.findById(deliveryId);

    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }

    if (delivery.status !== 'delivered') {
      return res.status(400).json({ message: 'Can only rate delivered orders' });
    }

    delivery.rating = {
      stars,
      feedback,
      ratedAt: new Date()
    };

    await delivery.save();

    // Update agent rating
    const agent = await DeliveryAgent.findById(delivery.deliveryAgentId);
    if (agent) {
      const newCount = agent.rating.count + 1;
      const newAverage = ((agent.rating.average * agent.rating.count) + stars) / newCount;
      
      agent.rating.average = newAverage;
      agent.rating.count = newCount;
      await agent.save();
    }

    logger.info(`Delivery ${deliveryId} rated ${stars} stars`);

    res.json(delivery);
  } catch (error) {
    logger.error('Rate delivery error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
