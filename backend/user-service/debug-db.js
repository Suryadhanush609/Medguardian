import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = 'mongodb://localhost:27017/medguardian_users';

async function listAndFixUsers() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to:', MONGODB_URI);
    
    // List all databases
    const admin = mongoose.connection.db.admin();
    const { databases } = await admin.listDatabases();
    console.log('\n📁 Available databases:');
    databases.forEach(db => console.log(`  - ${db.name}`));
    
    // List all collections in current database
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('\n📦 Collections in medguardian_users:');
    if (collections.length === 0) {
      console.log('  (empty - no collections yet)');
    } else {
      collections.forEach(col => console.log(`  - ${col.name}`));
    }
    
    // Try to find users
    const User = mongoose.model('User', new mongoose.Schema({
      username: String,
      email: String,
      password: String,
      role: String,
      isActive: Boolean,
      profile: Object
    }));
    
    const users = await User.find({});
    console.log(`\n👥 Found ${users.length} users`);
    
    if (users.length === 0) {
      console.log('\n⚠️  No users found! Creating admin user...');
      
      const hashedPassword = await bcrypt.hash('password', 10);
      
      const admin = new User({
        username: 'admin',
        email: 'admin@pharmacy.com',
        password: hashedPassword,
        role: 'pharmacist',
        isActive: true,
        profile: {
          firstName: 'Admin',
          lastName: 'Pharmacist',
          phone: '+1234567890'
        }
      });
      
      await admin.save();
      console.log('✅ Admin user created!');
      console.log('   Username: admin');
      console.log('   Password: password');
      
      // Verify it was saved
      const saved = await User.findOne({ username: 'admin' });
      console.log('\n🔍 Verification:');
      console.log('   User found:', !!saved);
      if (saved) {
        const isMatch = await bcrypt.compare('password', saved.password);
        console.log('   Password matches:', isMatch);
      }
    } else {
      users.forEach(user => {
        console.log(`  - ${user.username} (${user.email}) - Role: ${user.role}`);
      });
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

listAndFixUsers();
