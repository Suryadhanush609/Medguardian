import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

async function fixAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/medguardian_users');
    console.log('Connected to MongoDB');

    // Create a dummy pharmacyId (we'll use a valid ObjectId)
    const dummyPharmacyId = new mongoose.Types.ObjectId();
    
    // Update the admin user with pharmacyId and email
    const result = await User.updateOne(
      { username: 'admin' },
      { 
        $set: { 
          pharmacyId: dummyPharmacyId,
          email: 'admin@medguardian.com'
        } 
      }
    );

    console.log('Update result:', result);

    // Verify the update
    const user = await User.findOne({ username: 'admin' }).select('-password');
    console.log('Updated user:', JSON.stringify(user, null, 2));

    await mongoose.connection.close();
    console.log('Done!');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixAdmin();
