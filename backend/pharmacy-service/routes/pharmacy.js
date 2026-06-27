import express from 'express';
import Pharmacy from '../models/Pharmacy.js';
import Inventory from '../models/Inventory.js';
import { authenticateToken } from '../middleware/auth.js';
import { getCacheService } from '../utils/cache.js';
import { publishToQueue } from '../utils/messageQueue.js';
import logger from '../utils/logger.js';

const router = express.Router();

// Get pharmacy inventory
router.get('/:pharmacyId/inventory', authenticateToken, async (req, res) => {
  try {
    const { pharmacyId } = req.params;
    const { search, category, page = 1, limit = 50 } = req.query;
    
    const cacheKey = `inventory:${pharmacyId}:${search || 'all'}:${category || 'all'}:${page}`;
    const cache = getCacheService();
    
    // Try cache first
    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }
    
    // Build query
    const query = { pharmacyId, isActive: true };
    if (search) {
      query.$text = { $search: search };
    }
    if (category) {
      query.category = category;
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [items, total] = await Promise.all([
      Inventory.find(query)
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ medicineName: 1 }),
      Inventory.countDocuments(query)
    ]);
    
    const result = {
      items,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    };
    
    // Cache for 5 minutes
    await cache.set(cacheKey, result, 300);
    
    res.json(result);
  } catch (error) {
    logger.error('Get inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add inventory item
router.post('/:pharmacyId/inventory', authenticateToken, async (req, res) => {
  try {
    const { pharmacyId } = req.params;
    
    // Verify user has access to this pharmacy
    if (req.user.role !== 'admin' && req.user.pharmacyId?.toString() !== pharmacyId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const item = new Inventory({
      pharmacyId,
      ...req.body
    });
    
    await item.save();
    
    // Invalidate cache
    const cache = getCacheService();
    await cache.delPattern(`inventory:${pharmacyId}:*`);
    
    // Publish event
    await publishToQueue('inventory.added', {
      pharmacyId,
      itemId: item._id,
      medicineName: item.medicineName,
      quantity: item.quantity,
      timestamp: new Date()
    });
    
    logger.info(`Inventory item added: ${item.medicineName} for pharmacy ${pharmacyId}`);
    
    res.status(201).json(item);
  } catch (error) {
    logger.error('Add inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update inventory item
router.put('/:pharmacyId/inventory/:itemId', authenticateToken, async (req, res) => {
  try {
    const { pharmacyId, itemId } = req.params;
    
    // Verify user has access
    if (req.user.role !== 'admin' && req.user.pharmacyId?.toString() !== pharmacyId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const item = await Inventory.findOneAndUpdate(
      { _id: itemId, pharmacyId },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    // Invalidate cache
    const cache = getCacheService();
    await cache.delPattern(`inventory:${pharmacyId}:*`);
    
    // Publish event
    await publishToQueue('inventory.updated', {
      pharmacyId,
      itemId: item._id,
      medicineName: item.medicineName,
      quantity: item.quantity,
      changes: req.body,
      timestamp: new Date()
    });
    
    logger.info(`Inventory item updated: ${item.medicineName}`);
    
    res.json(item);
  } catch (error) {
    logger.error('Update inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete inventory item
router.delete('/:pharmacyId/inventory/:itemId', authenticateToken, async (req, res) => {
  try {
    const { pharmacyId, itemId } = req.params;
    
    // Verify user has access
    if (req.user.role !== 'admin' && req.user.pharmacyId?.toString() !== pharmacyId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const item = await Inventory.findOneAndUpdate(
      { _id: itemId, pharmacyId },
      { isActive: false },
      { new: true }
    );
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    // Invalidate cache
    const cache = getCacheService();
    await cache.delPattern(`inventory:${pharmacyId}:*`);
    
    logger.info(`Inventory item deleted: ${item.medicineName}`);
    
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    logger.error('Delete inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Search medicines across all pharmacies
router.get('/search', async (req, res) => {
  try {
    const { q, lat, lng, radius = 10 } = req.query;
    
    if (!q) {
      return res.status(400).json({ message: 'Search query required' });
    }
    
    const cacheKey = `search:${q}:${lat}:${lng}:${radius}`;
    const cache = getCacheService();
    
    // Try cache
    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }
    
    // Search inventory
    let inventoryQuery = {
      $text: { $search: q },
      quantity: { $gt: 0 },
      isActive: true
    };
    
    const items = await Inventory.find(inventoryQuery)
      .populate('pharmacyId')
      .limit(50);
    
    // Group by pharmacy
    const pharmacies = {};
    items.forEach(item => {
      const pharma = item.pharmacyId;
      if (!pharmacies[pharma._id]) {
        pharmacies[pharma._id] = {
          pharmacy: pharma,
          medicines: []
        };
      }
      pharmacies[pharma._id].medicines.push(item);
    });
    
    const result = Object.values(pharmacies);
    
    // Cache for 2 minutes
    await cache.set(cacheKey, result, 120);
    
    res.json(result);
  } catch (error) {
    logger.error('Search error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
