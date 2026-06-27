import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://admin:admin123@localhost:27017/medguardian?authSource=admin';

// Define Schemas for Seeding
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  phone: String,
  password: String,
  role: { type: String, enum: ['user', 'pharmacist', 'delivery_agent', 'admin'], default: 'user' },
  addresses: [{ street: String, city: String, zipCode: String }],
  wallet: { balance: Number, transactions: [] },
  medicalHistory: [String],
  allergies: [String],
  createdAt: { type: Date, default: Date.now }
});

const pharmacySchema = new mongoose.Schema({
  name: String,
  address: String,
  city: String,
  phone: String,
  email: String,
  coordinates: { latitude: Number, longitude: Number },
  operatingHours: { open: String, close: String },
  licenseNumber: String,
  verificationStatus: String,
  createdAt: { type: Date, default: Date.now }
});

const pharmacistSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  phone: String,
  password: String,
  pharmacyId: mongoose.Schema.Types.ObjectId,
  licenseNumber: String,
  qualifications: [String],
  shiftStart: String,
  shiftEnd: String,
  isAvailable: Boolean,
  createdAt: { type: Date, default: Date.now }
});

const inventorySchema = new mongoose.Schema({
  pharmacyId: mongoose.Schema.Types.ObjectId,
  medicineName: String,
  dosage: String,
  form: String,
  price: Number,
  quantity: Number,
  expiryDate: Date,
  sideEffects: [String],
  interactions: [String],
  createdAt: { type: Date, default: Date.now }
});

const deliveryAgentSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  phone: String,
  password: String,
  vehicleType: String,
  vehicleNumber: String,
  licenseNumber: String,
  documentVerified: Boolean,
  currentLocation: { latitude: Number, longitude: Number },
  isOnline: Boolean,
  totalDeliveries: Number,
  averageRating: Number,
  earningsToday: Number,
  createdAt: { type: Date, default: Date.now }
});

const orderSchema = new mongoose.Schema({
  orderNumber: String,
  userId: mongoose.Schema.Types.ObjectId,
  pharmacyId: mongoose.Schema.Types.ObjectId,
  pharmacistId: mongoose.Schema.Types.ObjectId,
  deliveryAgentId: mongoose.Schema.Types.ObjectId,
  items: [{
    medicineId: mongoose.Schema.Types.ObjectId,
    medicineName: String,
    dosage: String,
    quantity: Number,
    price: Number
  }],
  totalAmount: Number,
  status: { type: String, enum: ['pending', 'confirmed', 'preparing', 'ready', 'dispatched', 'delivered'], default: 'pending' },
  statusHistory: [{
    status: String,
    timestamp: Date,
    changedBy: String
  }],
  deliveryAddress: { street: String, city: String, zipCode: String },
  paymentMethod: String,
  createdAt: { type: Date, default: Date.now }
});

const seedDatabase = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✓ MongoDB connected successfully');

    // Get collections
    const User = mongoose.model('User', userSchema);
    const Pharmacy = mongoose.model('Pharmacy', pharmacySchema);
    const Pharmacist = mongoose.model('Pharmacist', pharmacistSchema);
    const Inventory = mongoose.model('Inventory', inventorySchema);
    const DeliveryAgent = mongoose.model('DeliveryAgent', deliveryAgentSchema);
    const Order = mongoose.model('Order', orderSchema);

    // Clear existing data
    console.log('🗑️  Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Pharmacy.deleteMany({}),
      Pharmacist.deleteMany({}),
      Inventory.deleteMany({}),
      DeliveryAgent.deleteMany({}),
      Order.deleteMany({})
    ]);
    console.log('✓ Collections cleared');

    // Hash password function
    const hashPassword = async (password) => {
      return bcrypt.hash(password, 10);
    };

    // ==================== SEED USERS ====================
    console.log('👥 Creating users...');
    const hashedPassword = await hashPassword('password123');

    const users = await User.insertMany([
      {
        name: 'Rajesh Kumar',
        email: 'rajesh@example.com',
        phone: '9876543210',
        password: hashedPassword,
        role: 'user',
        addresses: [
          { street: '123 Main St', city: 'Delhi', zipCode: '110001' },
          { street: '456 Park Ave', city: 'Delhi', zipCode: '110002' }
        ],
        wallet: { balance: 5000, transactions: [] },
        medicalHistory: ['Diabetes'],
        allergies: ['Penicillin']
      },
      {
        name: 'Priya Singh',
        email: 'priya@example.com',
        phone: '9876543211',
        password: hashedPassword,
        role: 'user',
        addresses: [
          { street: '789 Oak Lane', city: 'Mumbai', zipCode: '400001' }
        ],
        wallet: { balance: 3000, transactions: [] },
        medicalHistory: [],
        allergies: []
      },
      {
        name: 'Amit Patel',
        email: 'amit@example.com',
        phone: '9876543212',
        password: hashedPassword,
        role: 'user',
        addresses: [
          { street: '321 Elm St', city: 'Bangalore', zipCode: '560001' }
        ],
        wallet: { balance: 2000, transactions: [] },
        medicalHistory: ['Hypertension'],
        allergies: []
      }
    ]);
    console.log(`✓ ${users.length} users created`);

    // ==================== SEED PHARMACIES ====================
    console.log('🏥 Creating pharmacies...');
    const pharmacies = await Pharmacy.insertMany([
      {
        name: 'HealthCare Plus Pharmacy',
        address: '123 Medical Complex',
        city: 'Delhi',
        phone: '011-12345678',
        email: 'info@healthcareplus.com',
        coordinates: { latitude: 28.7041, longitude: 77.1025 },
        operatingHours: { open: '08:00', close: '22:00' },
        licenseNumber: 'LICENSE001',
        verificationStatus: 'verified'
      },
      {
        name: 'MediCare Pharmacy',
        address: '456 Health Building',
        city: 'Mumbai',
        phone: '022-23456789',
        email: 'info@medicare.com',
        coordinates: { latitude: 19.0760, longitude: 72.8777 },
        operatingHours: { open: '09:00', close: '21:00' },
        licenseNumber: 'LICENSE002',
        verificationStatus: 'verified'
      },
      {
        name: 'City Health Pharmacy',
        address: '789 Wellness Center',
        city: 'Bangalore',
        phone: '080-34567890',
        email: 'info@cityhealth.com',
        coordinates: { latitude: 12.9716, longitude: 77.5946 },
        operatingHours: { open: '07:00', close: '23:00' },
        licenseNumber: 'LICENSE003',
        verificationStatus: 'verified'
      }
    ]);
    console.log(`✓ ${pharmacies.length} pharmacies created`);

    // ==================== SEED PHARMACISTS ====================
    console.log('💊 Creating pharmacists...');
    const pharmacists = await Pharmacist.insertMany([
      {
        name: 'Dr. Anil Kumar',
        email: 'anil.pharma@example.com',
        phone: '9876543220',
        password: hashedPassword,
        pharmacyId: pharmacies[0]._id,
        licenseNumber: 'PHARMA001',
        qualifications: ['B.Pharm', 'M.Pharm'],
        shiftStart: '08:00',
        shiftEnd: '16:00',
        isAvailable: true
      },
      {
        name: 'Dr. Neha Sharma',
        email: 'neha.pharma@example.com',
        phone: '9876543221',
        password: hashedPassword,
        pharmacyId: pharmacies[1]._id,
        licenseNumber: 'PHARMA002',
        qualifications: ['B.Pharm', 'D.Pharm'],
        shiftStart: '09:00',
        shiftEnd: '17:00',
        isAvailable: true
      },
      {
        name: 'Dr. Rajesh Gupta',
        email: 'rajesh.pharma@example.com',
        phone: '9876543222',
        password: hashedPassword,
        pharmacyId: pharmacies[2]._id,
        licenseNumber: 'PHARMA003',
        qualifications: ['B.Pharm', 'MBA'],
        shiftStart: '07:00',
        shiftEnd: '15:00',
        isAvailable: true
      }
    ]);
    console.log(`✓ ${pharmacists.length} pharmacists created`);

    // ==================== SEED INVENTORY ====================
    console.log('💉 Creating inventory...');
    const inventory = await Inventory.insertMany([
      {
        pharmacyId: pharmacies[0]._id,
        medicineName: 'Aspirin',
        dosage: '500mg',
        form: 'Tablet',
        price: 50,
        quantity: 100,
        expiryDate: new Date('2026-12-31'),
        sideEffects: ['Nausea', 'Heartburn'],
        interactions: ['Warfarin', 'Ibuprofen']
      },
      {
        pharmacyId: pharmacies[0]._id,
        medicineName: 'Metformin',
        dosage: '500mg',
        form: 'Tablet',
        price: 150,
        quantity: 50,
        expiryDate: new Date('2026-06-30'),
        sideEffects: ['Diarrhea', 'Nausea'],
        interactions: ['Alcohol', 'Contrast Dye']
      },
      {
        pharmacyId: pharmacies[0]._id,
        medicineName: 'Cough Syrup',
        dosage: '10ml',
        form: 'Liquid',
        price: 120,
        quantity: 75,
        expiryDate: new Date('2025-12-31'),
        sideEffects: ['Drowsiness'],
        interactions: ['Alcohol']
      },
      {
        pharmacyId: pharmacies[1]._id,
        medicineName: 'Amoxicillin',
        dosage: '250mg',
        form: 'Capsule',
        price: 200,
        quantity: 60,
        expiryDate: new Date('2026-03-31'),
        sideEffects: ['Allergic Reaction', 'Rash'],
        interactions: ['Oral Contraceptives']
      },
      {
        pharmacyId: pharmacies[1]._id,
        medicineName: 'Cetirizine',
        dosage: '10mg',
        form: 'Tablet',
        price: 80,
        quantity: 80,
        expiryDate: new Date('2026-09-30'),
        sideEffects: ['Drowsiness', 'Dry Mouth'],
        interactions: ['Alcohol']
      },
      {
        pharmacyId: pharmacies[2]._id,
        medicineName: 'Ibuprofen',
        dosage: '400mg',
        form: 'Tablet',
        price: 60,
        quantity: 120,
        expiryDate: new Date('2026-08-31'),
        sideEffects: ['Stomach Upset'],
        interactions: ['Aspirin', 'Warfarin']
      },
      {
        pharmacyId: pharmacies[2]._id,
        medicineName: 'Omeprazole',
        dosage: '20mg',
        form: 'Capsule',
        price: 180,
        quantity: 45,
        expiryDate: new Date('2026-05-31'),
        sideEffects: ['Headache', 'Nausea'],
        interactions: ['Clopidogrel']
      },
      {
        pharmacyId: pharmacies[2]._id,
        medicineName: 'Vitamin D3',
        dosage: '1000IU',
        form: 'Tablet',
        price: 100,
        quantity: 200,
        expiryDate: new Date('2027-12-31'),
        sideEffects: [],
        interactions: []
      }
    ]);
    console.log(`✓ ${inventory.length} medicines added to inventory`);

    // ==================== SEED DELIVERY AGENTS ====================
    console.log('🚗 Creating delivery agents...');
    const drivers = await DeliveryAgent.insertMany([
      {
        name: 'Ravi Kumar',
        email: 'ravi.delivery@example.com',
        phone: '9876543230',
        password: hashedPassword,
        vehicleType: 'Bike',
        vehicleNumber: 'DL-01-AB-1234',
        licenseNumber: 'DL001',
        documentVerified: true,
        currentLocation: { latitude: 28.7041, longitude: 77.1025 },
        isOnline: true,
        totalDeliveries: 150,
        averageRating: 4.8,
        earningsToday: 0
      },
      {
        name: 'Vinod Singh',
        email: 'vinod.delivery@example.com',
        phone: '9876543231',
        password: hashedPassword,
        vehicleType: 'Bike',
        vehicleNumber: 'DL-01-CD-5678',
        licenseNumber: 'DL002',
        documentVerified: true,
        currentLocation: { latitude: 19.0760, longitude: 72.8777 },
        isOnline: true,
        totalDeliveries: 200,
        averageRating: 4.9,
        earningsToday: 0
      },
      {
        name: 'Deepak Patel',
        email: 'deepak.delivery@example.com',
        phone: '9876543232',
        password: hashedPassword,
        vehicleType: 'Car',
        vehicleNumber: 'GJ-01-EF-9012',
        licenseNumber: 'DL003',
        documentVerified: true,
        currentLocation: { latitude: 12.9716, longitude: 77.5946 },
        isOnline: true,
        totalDeliveries: 300,
        averageRating: 4.7,
        earningsToday: 0
      }
    ]);
    console.log(`✓ ${drivers.length} delivery agents created`);

    // ==================== SEED ORDERS ====================
    console.log('📦 Creating sample orders...');
    const orders = await Order.insertMany([
      {
        orderNumber: 'ORD-001-' + Date.now(),
        userId: users[0]._id,
        pharmacyId: pharmacies[0]._id,
        pharmacistId: pharmacists[0]._id,
        deliveryAgentId: drivers[0]._id,
        items: [
          {
            medicineId: inventory[0]._id,
            medicineName: 'Aspirin',
            dosage: '500mg',
            quantity: 1,
            price: 50
          }
        ],
        totalAmount: 50,
        status: 'delivered',
        statusHistory: [
          { status: 'pending', timestamp: new Date(Date.now() - 3600000), changedBy: 'System' },
          { status: 'confirmed', timestamp: new Date(Date.now() - 2400000), changedBy: 'Pharmacist' },
          { status: 'preparing', timestamp: new Date(Date.now() - 1800000), changedBy: 'Pharmacist' },
          { status: 'ready', timestamp: new Date(Date.now() - 1200000), changedBy: 'Pharmacist' },
          { status: 'dispatched', timestamp: new Date(Date.now() - 600000), changedBy: 'Driver' },
          { status: 'delivered', timestamp: new Date(), changedBy: 'Driver' }
        ],
        deliveryAddress: users[0].addresses[0],
        paymentMethod: 'wallet'
      },
      {
        orderNumber: 'ORD-002-' + Date.now(),
        userId: users[1]._id,
        pharmacyId: pharmacies[1]._id,
        pharmacistId: pharmacists[1]._id,
        deliveryAgentId: drivers[1]._id,
        items: [
          {
            medicineId: inventory[3]._id,
            medicineName: 'Amoxicillin',
            dosage: '250mg',
            quantity: 2,
            price: 200
          }
        ],
        totalAmount: 400,
        status: 'ready',
        statusHistory: [
          { status: 'pending', timestamp: new Date(Date.now() - 1800000), changedBy: 'System' },
          { status: 'confirmed', timestamp: new Date(Date.now() - 1200000), changedBy: 'Pharmacist' },
          { status: 'preparing', timestamp: new Date(Date.now() - 600000), changedBy: 'Pharmacist' },
          { status: 'ready', timestamp: new Date(), changedBy: 'Pharmacist' }
        ],
        deliveryAddress: users[1].addresses[0],
        paymentMethod: 'wallet'
      },
      {
        orderNumber: 'ORD-003-' + Date.now(),
        userId: users[2]._id,
        pharmacyId: pharmacies[2]._id,
        pharmacistId: pharmacists[2]._id,
        items: [
          {
            medicineId: inventory[5]._id,
            medicineName: 'Ibuprofen',
            dosage: '400mg',
            quantity: 1,
            price: 60
          },
          {
            medicineId: inventory[7]._id,
            medicineName: 'Vitamin D3',
            dosage: '1000IU',
            quantity: 1,
            price: 100
          }
        ],
        totalAmount: 160,
        status: 'pending',
        statusHistory: [
          { status: 'pending', timestamp: new Date(), changedBy: 'System' }
        ],
        deliveryAddress: users[2].addresses[0],
        paymentMethod: 'wallet'
      }
    ]);
    console.log(`✓ ${orders.length} sample orders created`);

    console.log('\n✅ DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('\n📊 SEEDED DATA SUMMARY:');
    console.log(`  • Users: ${users.length}`);
    console.log(`  • Pharmacies: ${pharmacies.length}`);
    console.log(`  • Pharmacists: ${pharmacists.length}`);
    console.log(`  • Medicines: ${inventory.length}`);
    console.log(`  • Delivery Agents: ${drivers.length}`);
    console.log(`  • Orders: ${orders.length}`);

    console.log('\n🔐 TEST CREDENTIALS:');
    console.log('  Users:');
    console.log('    • Email: rajesh@example.com | Pass: password123');
    console.log('    • Email: priya@example.com | Pass: password123');
    console.log('    • Email: amit@example.com | Pass: password123');
    console.log('  Pharmacists:');
    console.log('    • Email: anil.pharma@example.com | Pass: password123');
    console.log('    • Email: neha.pharma@example.com | Pass: password123');
    console.log('    • Email: rajesh.pharma@example.com | Pass: password123');
    console.log('  Drivers:');
    console.log('    • Email: ravi.delivery@example.com | Pass: password123');
    console.log('    • Email: vinod.delivery@example.com | Pass: password123');
    console.log('    • Email: deepak.delivery@example.com | Pass: password123');

    await mongoose.disconnect();
    console.log('\n✓ Seeding complete. Disconnected from MongoDB.');
    process.exit(0);
  } catch (error) {
    console.error('✗ ERROR DURING SEEDING:', error.message);
    console.error(error);
    process.exit(1);
  }
};

seedDatabase();
