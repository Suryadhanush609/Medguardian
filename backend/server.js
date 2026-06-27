import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import {
  User,
  Pharmacy,
  Pharmacist,
  Inventory,
  DeliveryAgent,
  Order,
  Transaction,
  Notification,
  Review
} from './models/index.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_change_in_production';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/medguardian';

// Middleware
app.use(cors({
  origin: ['http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003', 'http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✓ MongoDB connected');
  } catch (error) {
    console.error('✗ MongoDB connection error:', error);
    process.exit(1);
  }
}

// JWT Token Generation
function generateToken(user) {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Auth Middleware
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
}

// ==================== HEALTH CHECK ====================
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'MedGuardian API is running' });
});

// ==================== AUTH ENDPOINTS ====================

// User Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, phone, password, role } = req.body;

    let user = null;

    // Try email first, then phone
    if (email) {
      if (role === 'pharmacist') {
        user = await Pharmacist.findOne({ email });
      } else if (role === 'delivery_agent') {
        user = await DeliveryAgent.findOne({ email });
      } else {
        user = await User.findOne({ email });
      }
    } else if (phone) {
      if (role === 'user') {
        user = await User.findOne({ phone });
      } else if (role === 'delivery_agent') {
        user = await DeliveryAgent.findOne({ phone });
      }
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user);
    res.json({
      success: true,
      token,
      user: user.toJSON ? user.toJSON() : user,
      message: 'Login successful'
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// User Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, role = 'user' } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const newUser = new User({
      firstName,
      lastName,
      email,
      phone,
      password,
      role
    });

    await newUser.save();

    const token = generateToken(newUser);
    res.json({
      success: true,
      token,
      user: newUser.toJSON(),
      message: 'Registration successful'
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== USER ENDPOINTS ====================

// Get User Profile
app.get('/api/users/:id', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user: user.toJSON() });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Update User Profile
app.put('/api/users/:id', verifyToken, async (req, res) => {
  try {
    const { firstName, lastName, profile, addresses } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        firstName,
        lastName,
        profile,
        addresses
      },
      { new: true }
    );
    res.json({ success: true, user: user.toJSON(), message: 'Profile updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Get User Orders
app.get('/api/users/:id/orders', verifyToken, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.id })
      .populate('pharmacyId', 'name address')
      .populate('deliveryAgentId', 'firstName lastName phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== PHARMACY ENDPOINTS ====================

// Get All Pharmacies
app.get('/api/pharmacies', async (req, res) => {
  try {
    const { city, latitude, longitude } = req.query;
    let query = { isActive: true };

    if (city) {
      query['address.city'] = city;
    }

    const pharmacies = await Pharmacy.find(query).select('-licenses');
    res.json({ success: true, pharmacies });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Get Pharmacy Details
app.get('/api/pharmacies/:id', async (req, res) => {
  try {
    const pharmacy = await Pharmacy.findById(req.params.id);
    if (!pharmacy) {
      return res.status(404).json({ success: false, message: 'Pharmacy not found' });
    }
    res.json({ success: true, pharmacy });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== INVENTORY ENDPOINTS ====================

// Get Medicines by Pharmacy
app.get('/api/pharmacies/:pharmacyId/medicines', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { pharmacyId: req.params.pharmacyId, isActive: true };

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const medicines = await Inventory.find(query);
    res.json({ success: true, medicines });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Search Medicines Across All Pharmacies
app.get('/api/medicines/search', async (req, res) => {
  try {
    const { name, category, city } = req.query;
    let query = { isActive: true };

    if (name) {
      query.$text = { $search: name };
    }

    if (category) {
      query.category = category;
    }

    const medicines = await Inventory.find(query)
      .populate('pharmacyId', 'name address phone')
      .limit(50);

    res.json({ success: true, medicines });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== ORDER ENDPOINTS ====================

// Create Order
app.post('/api/orders', verifyToken, async (req, res) => {
  try {
    const {
      userId,
      pharmacyId,
      items,
      totalAmount,
      deliveryAddress,
      paymentMethod,
      specialInstructions
    } = req.body;

    // Calculate totals
    let subtotal = 0;
    const processedItems = await Promise.all(items.map(async (item) => {
      const inventory = await Inventory.findById(item.inventoryId);
      if (!inventory) {
        throw new Error(`Medicine not found: ${item.inventoryId}`);
      }
      const itemTotal = inventory.price * item.quantity;
      subtotal += itemTotal;
      return {
        inventoryId: item.inventoryId,
        medicineName: inventory.medicineName,
        quantity: item.quantity,
        price: inventory.price,
        prescriptionRequired: inventory.prescriptionRequired
      };
    }));

    const deliveryCharge = 10;
    const total = subtotal + deliveryCharge;

    const newOrder = new Order({
      userId,
      pharmacyId,
      items: processedItems,
      subtotal,
      totalAmount: total,
      deliveryCharge,
      discountApplied: 0,
      deliveryAddress,
      paymentMethod,
      specialInstructions,
      status: 'pending',
      paymentStatus: paymentMethod === 'cash' ? 'pending' : 'paid',
      statusHistory: [{
        status: 'pending',
        timestamp: new Date(),
        updatedBy: userId,
        notes: 'Order placed'
      }]
    });

    await newOrder.save();

    // Create notification for pharmacist
    const pharmacists = await Pharmacist.find({ pharmacyId });
    for (const pharmacist of pharmacists) {
      await Notification.create({
        recipientId: pharmacist._id,
        recipientRole: 'pharmacist',
        type: 'order_status',
        title: 'New Order',
        message: `New order ${newOrder.orderNumber} received`,
        orderId: newOrder._id,
        isRead: false
      });
    }

    res.json({
      success: true,
      order: newOrder,
      message: 'Order created successfully'
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Get Order Details
app.get('/api/orders/:id', verifyToken, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'firstName lastName phone email')
      .populate('pharmacyId', 'name address phone')
      .populate('deliveryAgentId', 'firstName lastName phone vehicle');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Update Order Status
app.put('/api/orders/:id/status', verifyToken, async (req, res) => {
  try {
    const { status, notes } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.status = status;
    order.statusHistory.push({
      status,
      timestamp: new Date(),
      updatedBy: req.user.id,
      notes
    });

    if (status === 'delivered') {
      order.actualDeliveryTime = new Date();
    }

    await order.save();

    // Create notification
    let recipientRole, recipientId;
    if (req.user.role === 'pharmacist') {
      recipientRole = 'user';
      recipientId = order.userId;
    } else if (req.user.role === 'delivery_agent') {
      recipientRole = 'user';
      recipientId = order.userId;
    }

    if (recipientId) {
      await Notification.create({
        recipientId,
        recipientRole,
        type: 'order_status',
        title: `Order ${status}`,
        message: `Your order ${order.orderNumber} has been ${status}`,
        orderId: order._id,
        isRead: false
      });
    }

    res.json({ success: true, order, message: 'Order status updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Assign Delivery Agent to Order
app.put('/api/orders/:id/assign-delivery', verifyToken, async (req, res) => {
  try {
    const { deliveryAgentId } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { deliveryAgentId },
      { new: true }
    );

    // Notify delivery agent
    await Notification.create({
      recipientId: deliveryAgentId,
      recipientRole: 'delivery_agent',
      type: 'order_status',
      title: 'New Delivery Assignment',
      message: `New delivery order assigned: ${order.orderNumber}`,
      orderId: order._id,
      isRead: false
    });

    res.json({ success: true, order, message: 'Delivery agent assigned' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== PHARMACIST ENDPOINTS ====================

// Get Pharmacist Profile
app.get('/api/pharmacists/:id', verifyToken, async (req, res) => {
  try {
    const pharmacist = await Pharmacist.findById(req.params.id);
    if (!pharmacist) {
      return res.status(404).json({ success: false, message: 'Pharmacist not found' });
    }
    res.json({ success: true, pharmacist });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Get Orders for Pharmacist's Pharmacy
app.get('/api/pharmacists/:id/orders', verifyToken, async (req, res) => {
  try {
    const pharmacist = await Pharmacist.findById(req.params.id);
    if (!pharmacist) {
      return res.status(404).json({ success: false, message: 'Pharmacist not found' });
    }

    const orders = await Order.find({ pharmacyId: pharmacist.pharmacyId })
      .populate('userId', 'firstName lastName phone')
      .populate('deliveryAgentId', 'firstName lastName phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Update Inventory
app.put('/api/pharmacists/:pharmacyId/inventory/:itemId', verifyToken, async (req, res) => {
  try {
    const { quantity, minStockLevel } = req.body;

    const item = await Inventory.findByIdAndUpdate(
      req.params.itemId,
      { quantity, minStockLevel },
      { new: true }
    );

    res.json({ success: true, item, message: 'Inventory updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== DELIVERY AGENT ENDPOINTS ====================

// Get Delivery Agent Profile
app.get('/api/delivery-agents/:id', verifyToken, async (req, res) => {
  try {
    const agent = await DeliveryAgent.findById(req.params.id);
    if (!agent) {
      return res.status(404).json({ success: false, message: 'Delivery agent not found' });
    }
    res.json({ success: true, agent });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Get Active Deliveries for Agent
app.get('/api/delivery-agents/:id/deliveries', verifyToken, async (req, res) => {
  try {
    const agent = await DeliveryAgent.findById(req.params.id);
    if (!agent) {
      return res.status(404).json({ success: false, message: 'Delivery agent not found' });
    }

    const deliveries = await Order.find({
      deliveryAgentId: req.params.id,
      status: { $in: ['dispatched', 'ready'] }
    })
      .populate('userId', 'firstName lastName phone')
      .populate('pharmacyId', 'name address phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, deliveries });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Update Delivery Agent Location
app.put('/api/delivery-agents/:id/location', verifyToken, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    const agent = await DeliveryAgent.findByIdAndUpdate(
      req.params.id,
      {
        currentLocation: {
          latitude,
          longitude,
          updatedAt: new Date()
        }
      },
      { new: true }
    );

    res.json({ success: true, agent, message: 'Location updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== NOTIFICATION ENDPOINTS ====================

// Get User Notifications
app.get('/api/notifications/:userId', verifyToken, async (req, res) => {
  try {
    const notifications = await Notification.find({ recipientId: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Mark Notification as Read
app.put('/api/notifications/:id/read', verifyToken, async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    res.json({ success: true, notification });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== HEALTH CHECK ====================

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'MedGuardian API',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ==================== SERVER START ====================

async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`\n🚀 MedGuardian API Server running on port ${PORT}`);
    console.log(`📍 Base URL: http://localhost:${PORT}`);
    console.log(`✓ CORS enabled for: http://localhost:3001, 3002, 3003, 5173, 5174\n`);
  });
}

startServer().catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

export default app;
