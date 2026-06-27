import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: String,
  role: String
});

const User = mongoose.model('User', userSchema);

async function checkUser() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/medguardian_users');
    console.log('Connected to MongoDB');

    const user = await User.findOne({ username: 'admin' });
    if (!user) {
      console.log('❌ User not found');
      process.exit(1);
    }

    console.log('User found:', user.username, user.email);
    console.log('Password hash:', user.password);
    
    // Test password comparison
    const isMatch = await bcrypt.compare('password', user.password);
    console.log('Password matches:', isMatch);
    
    if (!isMatch) {
      console.log('\n⚠️  Password does NOT match! Fixing...');
      user.password = await bcrypt.hash('password', 10);
      await User.updateOne({ _id: user._id }, { $set: { password: user.password } });
      console.log('✅ Password updated successfully!');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkUser();
