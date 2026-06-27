import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { generateAccessToken, generateRefreshToken, verifyToken } from '../utils/auth.js';
import { publishToQueue } from '../utils/messageQueue.js';
import logger from '../utils/logger.js';

const router = express.Router();

// Register new user
router.post('/register',
  [
    body('username').trim().isLength({ min: 3 }).escape(),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('role').optional().isIn(['user', 'pharmacist', 'delivery_agent'])
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { username, email, password, role = 'user', profile } = req.body;

      // Check if user exists
      const existingUser = await User.findOne({ $or: [{ email }, { username }] });
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      // Create user
      const user = new User({
        username,
        email,
        password,
        role,
        profile
      });

      await user.save();

      // Publish user created event
      await publishToQueue('user.created', {
        userId: user._id,
        email: user.email,
        role: user.role,
        timestamp: new Date()
      });

      logger.info(`New user registered: ${user.email}`);

      res.status(201).json({
        message: 'User registered successfully',
        user: user.toJSON()
      });
    } catch (error) {
      logger.error('Registration error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Login
router.post('/login',
  [
    body('username').trim(),
    body('password').exists()
  ],
  async (req, res) => {
    try {
      const { username, password } = req.body;

      // Find user
      const user = await User.findOne({
        $or: [{ username }, { email: username }],
        isActive: true
      });

      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Check password
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Generate tokens
      const accessToken = generateAccessToken({
        userId: user._id,
        username: user.username,
        role: user.role,
        pharmacyId: user.pharmacyId
      });

      const refreshToken = generateRefreshToken({
        userId: user._id
      });

      // Save refresh token
      user.refreshTokens.push({
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      });
      user.lastLogin = new Date();
      await user.save();

      // Publish login event (non-blocking)
      publishToQueue('user.login', {
        userId: user._id,
        username: user.username,
        role: user.role,
        timestamp: new Date()
      }).catch(err => logger.error('Failed to publish login event:', err));

      logger.info(`User logged in: ${user.email}`);

      res.json({
        access_token: accessToken,
        refresh_token: refreshToken,
        user: user.toJSON()
      });
    } catch (error) {
      logger.error('Login error:', error);
      console.error('Login error details:', error.message, error.stack);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
);

// Refresh token
router.post('/refresh', async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(400).json({ message: 'Refresh token required' });
    }

    // Verify refresh token
    const decoded = verifyToken(refresh_token);
    
    // Find user and check if refresh token is valid
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    const validToken = user.refreshTokens.find(
      t => t.token === refresh_token && t.expiresAt > new Date()
    );

    if (!validToken) {
      return res.status(401).json({ message: 'Invalid or expired refresh token' });
    }

    // Generate new access token
    const accessToken = generateAccessToken({
      userId: user._id,
      username: user.username,
      role: user.role,
      pharmacyId: user.pharmacyId
    });

    res.json({ access_token: accessToken });
  } catch (error) {
    logger.error('Token refresh error:', error);
    res.status(401).json({ message: 'Invalid token' });
  }
});

// Logout
router.post('/logout', async (req, res) => {
  try {
    const { refresh_token, userId } = req.body;

    if (userId && refresh_token) {
      const user = await User.findById(userId);
      if (user) {
        user.refreshTokens = user.refreshTokens.filter(t => t.token !== refresh_token);
        await user.save();
      }
    }

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    logger.error('Logout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
