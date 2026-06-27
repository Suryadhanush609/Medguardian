import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

// User Schema (copy from model)
const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: String,
  role: String,
  profile: Object,
  isActive: { type: Boolean, default: true }
});

const User = mongoose.model('User', userSchema);

async function seedUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/medguardian_users');
    console.log('Connected to MongoDB');

    // Check if admin exists
    const existing = await User.findOne({ username: 'admin' });
    if (existing) {
      console.log('Admin user already exists - deleting to recreate');
      await User.deleteOne({ username: 'admin' });
    }

    // Create admin user (password will be auto-hashed by the model)
    const admin = new User({
      username: 'admin',
      email: 'admin@pharmacy.com',
      password: 'password',  // Will be hashed by pre-save hook
      role: 'pharmacist',
      profile: {
        firstName: 'Admin',
        lastName: 'Pharmacist',
        phone: '+1234567890'
      },
      isActive: true
    });

    await admin.save();
    console.log('✅ Admin user created successfully!');
    console.log('Username: admin');
    console.log('Password: password');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

seedUser();
