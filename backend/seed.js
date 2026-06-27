import mongoose from 'mongoose';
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

// Connect to MongoDB
async function connectDB() {
  try {
    await mongoose.connect('mongodb://localhost:27017/medguardian', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✓ MongoDB connected');
  } catch (error) {
    console.error('✗ MongoDB connection error:', error);
    process.exit(1);
  }
}

// Hash password function
async function hashPassword(password) {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
}

// Seed database
async function seedDatabase() {
  try {
    // Clear existing data
    console.log('🔄 Clearing existing data...');
    await User.deleteMany({});
    await Pharmacy.deleteMany({});
    await Pharmacist.deleteMany({});
    await Inventory.deleteMany({});
    await DeliveryAgent.deleteMany({});
    await Order.deleteMany({});
    await Transaction.deleteMany({});
    await Notification.deleteMany({});
    await Review.deleteMany({});

    // ==================== CREATE USERS ====================
    console.log('📝 Creating users...');
    const hashedPassword = await hashPassword('password123');

    const users = await User.create([
      {
        firstName: 'Rajesh',
        lastName: 'Kumar',
        email: 'rajesh@example.com',
        phone: '9876543210',
        password: hashedPassword,
        role: 'user',
        profile: {
          dateOfBirth: new Date('1990-05-15'),
          gender: 'male',
          medicalHistory: ['Diabetes', 'Hypertension'],
          allergies: ['Penicillin']
        },
        addresses: [
          {
            _id: new mongoose.Types.ObjectId(),
            label: 'home',
            street: '123 Main Street, Apartment 5',
            city: 'Bangalore',
            state: 'Karnataka',
            zipCode: '560001',
            coordinates: { latitude: 12.9716, longitude: 77.5946 },
            isDefault: true
          },
          {
            _id: new mongoose.Types.ObjectId(),
            label: 'work',
            street: '456 Business Park, Building A',
            city: 'Bangalore',
            state: 'Karnataka',
            zipCode: '560034',
            coordinates: { latitude: 13.0001, longitude: 77.5700 },
            isDefault: false
          }
        ],
        wallet: { balance: 500 },
        isActive: true,
        isEmailVerified: true
      },
      {
        firstName: 'Priya',
        lastName: 'Singh',
        email: 'priya@example.com',
        phone: '9876543211',
        password: hashedPassword,
        role: 'user',
        profile: {
          dateOfBirth: new Date('1995-08-22'),
          gender: 'female',
          medicalHistory: [],
          allergies: ['Sulfa drugs']
        },
        addresses: [
          {
            _id: new mongoose.Types.ObjectId(),
            label: 'home',
            street: '789 Green Avenue',
            city: 'Bangalore',
            state: 'Karnataka',
            zipCode: '560011',
            coordinates: { latitude: 13.0267, longitude: 77.5992 },
            isDefault: true
          }
        ],
        wallet: { balance: 1000 },
        isActive: true,
        isEmailVerified: true
      },
      {
        firstName: 'Amit',
        lastName: 'Patel',
        email: 'amit@example.com',
        phone: '9876543212',
        password: hashedPassword,
        role: 'user',
        profile: {
          dateOfBirth: new Date('1988-12-10'),
          gender: 'male',
          medicalHistory: ['Asthma'],
          allergies: []
        },
        addresses: [
          {
            _id: new mongoose.Types.ObjectId(),
            label: 'home',
            street: '321 Sunset Road',
            city: 'Bangalore',
            state: 'Karnataka',
            zipCode: '560040',
            coordinates: { latitude: 12.8729, longitude: 77.5937 },
            isDefault: true
          }
        ],
        wallet: { balance: 750 },
        isActive: true,
        isEmailVerified: true
      }
    ]);

    console.log('✓ Created', users.length, 'users');

    // ==================== CREATE PHARMACIES ====================
    console.log('📝 Creating pharmacies...');
    const pharmacies = await Pharmacy.create([
      {
        name: 'HealthCare Plus Pharmacy',
        email: 'healthcareplus@example.com',
        phone: '8800112233',
        registrationNumber: 'REG001',
        address: {
          street: '100 Medical Street',
          city: 'Bangalore',
          state: 'Karnataka',
          zipCode: '560001',
          coordinates: { latitude: 12.9700, longitude: 77.5900 }
        },
        operatingHours: {
          monday: { open: '09:00', close: '21:00' },
          tuesday: { open: '09:00', close: '21:00' },
          wednesday: { open: '09:00', close: '21:00' },
          thursday: { open: '09:00', close: '21:00' },
          friday: { open: '09:00', close: '21:00' },
          saturday: { open: '10:00', close: '20:00' },
          sunday: { open: '10:00', close: '20:00' }
        },
        staff: {
          manager: {
            name: 'Dr. Sharma',
            phone: '9999999999',
            email: 'sharma@healthcare.com'
          }
        },
        rating: { average: 4.5, count: 120 },
        licenses: [
          {
            number: 'LIC001',
            expiryDate: new Date('2026-12-31'),
            verified: true
          }
        ],
        isActive: true
      },
      {
        name: 'MediCare Pharmacy',
        email: 'medicare@example.com',
        phone: '8800112234',
        registrationNumber: 'REG002',
        address: {
          street: '200 Care Avenue',
          city: 'Bangalore',
          state: 'Karnataka',
          zipCode: '560034',
          coordinates: { latitude: 13.0050, longitude: 77.5700 }
        },
        operatingHours: {
          monday: { open: '08:00', close: '22:00' },
          tuesday: { open: '08:00', close: '22:00' },
          wednesday: { open: '08:00', close: '22:00' },
          thursday: { open: '08:00', close: '22:00' },
          friday: { open: '08:00', close: '22:00' },
          saturday: { open: '09:00', close: '21:00' },
          sunday: { open: '09:00', close: '21:00' }
        },
        staff: {
          manager: {
            name: 'Mr. Verma',
            phone: '9999999998',
            email: 'verma@medicare.com'
          }
        },
        rating: { average: 4.3, count: 95 },
        licenses: [
          {
            number: 'LIC002',
            expiryDate: new Date('2026-06-30'),
            verified: true
          }
        ],
        isActive: true
      },
      {
        name: 'City Health Pharmacy',
        email: 'cityhealth@example.com',
        phone: '8800112235',
        registrationNumber: 'REG003',
        address: {
          street: '300 City Center',
          city: 'Bangalore',
          state: 'Karnataka',
          zipCode: '560040',
          coordinates: { latitude: 12.8750, longitude: 77.5950 }
        },
        operatingHours: {
          monday: { open: '09:00', close: '20:00' },
          tuesday: { open: '09:00', close: '20:00' },
          wednesday: { open: '09:00', close: '20:00' },
          thursday: { open: '09:00', close: '20:00' },
          friday: { open: '09:00', close: '20:00' },
          saturday: { open: '10:00', close: '19:00' },
          sunday: { open: '10:00', close: '19:00' }
        },
        staff: {
          manager: {
            name: 'Ms. Nair',
            phone: '9999999997',
            email: 'nair@cityhealth.com'
          }
        },
        rating: { average: 4.7, count: 150 },
        licenses: [
          {
            number: 'LIC003',
            expiryDate: new Date('2025-09-15'),
            verified: true
          }
        ],
        isActive: true
      }
    ]);

    console.log('✓ Created', pharmacies.length, 'pharmacies');

    // ==================== CREATE PHARMACISTS ====================
    console.log('📝 Creating pharmacists...');
    const pharmacists = await Pharmacist.create([
      {
        firstName: 'Dr. Anil',
        lastName: 'Kumar',
        email: 'anil.pharma@example.com',
        phone: '9988776655',
        password: hashedPassword,
        role: 'pharmacist',
        pharmacyId: pharmacies[0]._id,
        license: {
          number: 'PHM001',
          expiryDate: new Date('2026-08-30'),
          verified: true
        },
        qualifications: ['B.Pharm', 'M.Pharm'],
        shiftsWorking: {
          monday: { start: '09:00', end: '17:00' },
          tuesday: { start: '09:00', end: '17:00' },
          wednesday: { start: '09:00', end: '17:00' },
          thursday: { start: '09:00', end: '17:00' },
          friday: { start: '09:00', end: '17:00' },
          saturday: { start: 'off', end: 'off' },
          sunday: { start: 'off', end: 'off' }
        },
        ordersProcessed: 45,
        rating: { average: 4.6, count: 45 },
        currentStatus: 'available',
        isActive: true
      },
      {
        firstName: 'Dr. Neha',
        lastName: 'Gupta',
        email: 'neha.pharma@example.com',
        phone: '9988776656',
        password: hashedPassword,
        role: 'pharmacist',
        pharmacyId: pharmacies[1]._id,
        license: {
          number: 'PHM002',
          expiryDate: new Date('2027-03-15'),
          verified: true
        },
        qualifications: ['B.Pharm'],
        shiftsWorking: {
          monday: { start: '17:00', end: '22:00' },
          tuesday: { start: '17:00', end: '22:00' },
          wednesday: { start: '17:00', end: '22:00' },
          thursday: { start: '17:00', end: '22:00' },
          friday: { start: '17:00', end: '22:00' },
          saturday: { start: '09:00', end: '15:00' },
          sunday: { start: 'off', end: 'off' }
        },
        ordersProcessed: 38,
        rating: { average: 4.4, count: 38 },
        currentStatus: 'available',
        isActive: true
      },
      {
        firstName: 'Dr. Rajesh',
        lastName: 'Nair',
        email: 'rajesh.pharma@example.com',
        phone: '9988776657',
        password: hashedPassword,
        role: 'pharmacist',
        pharmacyId: pharmacies[2]._id,
        license: {
          number: 'PHM003',
          expiryDate: new Date('2025-12-20'),
          verified: true
        },
        qualifications: ['B.Pharm', 'M.Pharm', 'PGDIP'],
        shiftsWorking: {
          monday: { start: '09:00', end: '17:00' },
          tuesday: { start: '09:00', end: '17:00' },
          wednesday: { start: '09:00', end: '17:00' },
          thursday: { start: '09:00', end: '17:00' },
          friday: { start: '09:00', end: '17:00' },
          saturday: { start: '10:00', end: '14:00' },
          sunday: { start: 'off', end: 'off' }
        },
        ordersProcessed: 62,
        rating: { average: 4.8, count: 62 },
        currentStatus: 'available',
        isActive: true
      }
    ]);

    console.log('✓ Created', pharmacists.length, 'pharmacists');

    // ==================== CREATE INVENTORY ====================
    console.log('📝 Creating inventory items...');
    const inventoryItems = await Inventory.create([
      // Pharmacy 1 Inventory
      {
        pharmacyId: pharmacies[0]._id,
        medicineName: 'Aspirin 100mg',
        genericName: 'Acetylsalicylic Acid',
        manufacturer: 'Cipla Ltd',
        category: 'Pain Relief',
        dosage: { strength: '100mg', form: 'Tablet' },
        quantity: 150,
        minStockLevel: 20,
        price: 25,
        prescriptionRequired: false,
        expiryDate: new Date('2026-12-31'),
        batchNumber: 'BATCH001',
        sideEffects: ['Stomach upset', 'Heartburn'],
        interactions: ['Ibuprofen', 'Warfarin'],
        storageInstructions: 'Store at room temperature',
        isActive: true
      },
      {
        pharmacyId: pharmacies[0]._id,
        medicineName: 'Amoxicillin 500mg',
        genericName: 'Amoxicillin',
        manufacturer: 'GSK',
        category: 'Antibiotics',
        dosage: { strength: '500mg', form: 'Capsule' },
        quantity: 80,
        minStockLevel: 15,
        price: 120,
        prescriptionRequired: true,
        expiryDate: new Date('2025-09-30'),
        batchNumber: 'BATCH002',
        sideEffects: ['Allergic reaction', 'Diarrhea'],
        interactions: ['Warfarin'],
        storageInstructions: 'Keep in cool and dry place',
        isActive: true
      },
      {
        pharmacyId: pharmacies[0]._id,
        medicineName: 'Vitamin D3 2000IU',
        genericName: 'Cholecalciferol',
        manufacturer: 'Himalaya',
        category: 'Vitamins',
        dosage: { strength: '2000IU', form: 'Capsule' },
        quantity: 200,
        minStockLevel: 30,
        price: 150,
        prescriptionRequired: false,
        expiryDate: new Date('2027-06-30'),
        batchNumber: 'BATCH003',
        sideEffects: [],
        interactions: [],
        storageInstructions: 'Store in cool place',
        isActive: true
      },
      {
        pharmacyId: pharmacies[0]._id,
        medicineName: 'Lisinopril 10mg',
        genericName: 'Lisinopril',
        manufacturer: 'Dr. Reddy',
        category: 'Cardiovascular',
        dosage: { strength: '10mg', form: 'Tablet' },
        quantity: 100,
        minStockLevel: 25,
        price: 80,
        prescriptionRequired: true,
        expiryDate: new Date('2025-11-15'),
        batchNumber: 'BATCH004',
        sideEffects: ['Dry cough', 'Dizziness'],
        interactions: ['NSAIDs', 'Potassium supplements'],
        storageInstructions: 'Room temperature',
        isActive: true
      },
      // Pharmacy 2 Inventory
      {
        pharmacyId: pharmacies[1]._id,
        medicineName: 'Ibuprofen 400mg',
        genericName: 'Ibuprofen',
        manufacturer: 'Pfizer',
        category: 'Pain Relief',
        dosage: { strength: '400mg', form: 'Tablet' },
        quantity: 180,
        minStockLevel: 30,
        price: 30,
        prescriptionRequired: false,
        expiryDate: new Date('2026-08-31'),
        batchNumber: 'BATCH005',
        sideEffects: ['Stomach pain', 'Heartburn'],
        interactions: ['Aspirin', 'Warfarin'],
        storageInstructions: 'Store at room temperature',
        isActive: true
      },
      {
        pharmacyId: pharmacies[1]._id,
        medicineName: 'Metformin 500mg',
        genericName: 'Metformin',
        manufacturer: 'Ranbaxy',
        category: 'Diabetes',
        dosage: { strength: '500mg', form: 'Tablet' },
        quantity: 120,
        minStockLevel: 25,
        price: 50,
        prescriptionRequired: true,
        expiryDate: new Date('2026-05-31'),
        batchNumber: 'BATCH006',
        sideEffects: ['Nausea', 'Diarrhea'],
        interactions: ['Alcohol', 'Cimetidine'],
        storageInstructions: 'Cool and dry place',
        isActive: true
      },
      // Pharmacy 3 Inventory
      {
        pharmacyId: pharmacies[2]._id,
        medicineName: 'Paracetamol 500mg',
        genericName: 'Paracetamol',
        manufacturer: 'Dolo',
        category: 'Pain Relief',
        dosage: { strength: '500mg', form: 'Tablet' },
        quantity: 250,
        minStockLevel: 40,
        price: 20,
        prescriptionRequired: false,
        expiryDate: new Date('2027-01-31'),
        batchNumber: 'BATCH007',
        sideEffects: ['Rare liver damage if overdosed'],
        interactions: ['Alcohol'],
        storageInstructions: 'Room temperature',
        isActive: true
      },
      {
        pharmacyId: pharmacies[2]._id,
        medicineName: 'Cetirizine 10mg',
        genericName: 'Cetirizine',
        manufacturer: 'Torrent',
        category: 'Respiratory',
        dosage: { strength: '10mg', form: 'Tablet' },
        quantity: 140,
        minStockLevel: 20,
        price: 35,
        prescriptionRequired: false,
        expiryDate: new Date('2026-10-15'),
        batchNumber: 'BATCH008',
        sideEffects: ['Drowsiness', 'Dry mouth'],
        interactions: [],
        storageInstructions: 'Store in cool place',
        isActive: true
      }
    ]);

    console.log('✓ Created', inventoryItems.length, 'inventory items');

    // ==================== CREATE DELIVERY AGENTS ====================
    console.log('📝 Creating delivery agents...');
    const deliveryAgents = await DeliveryAgent.create([
      {
        firstName: 'Ravi',
        lastName: 'Kumar',
        email: 'ravi.delivery@example.com',
        phone: '9876543220',
        password: hashedPassword,
        role: 'delivery_agent',
        vehicle: {
          type: 'bike',
          registrationNumber: 'KA01AB1234',
          model: 'Hero Honda Splendor'
        },
        documents: {
          licenseNumber: 'DL001',
          licenseExpiry: new Date('2026-12-31'),
          licenseVerified: true,
          insuranceNumber: 'INS001',
          insuranceExpiry: new Date('2025-12-31'),
          insuranceVerified: true
        },
        status: 'available',
        currentLocation: {
          latitude: 12.9716,
          longitude: 77.5946,
          updatedAt: new Date()
        },
        activeDeliveries: 0,
        completedDeliveries: 45,
        totalEarnings: 12500,
        todayEarnings: 450,
        rating: { average: 4.7, count: 45 },
        bankDetails: {
          accountNumber: '1234567890',
          ifscCode: 'AXIS0001',
          accountHolder: 'Ravi Kumar'
        },
        isActive: true
      },
      {
        firstName: 'Vinod',
        lastName: 'Singh',
        email: 'vinod.delivery@example.com',
        phone: '9876543221',
        password: hashedPassword,
        role: 'delivery_agent',
        vehicle: {
          type: 'scooter',
          registrationNumber: 'KA02CD5678',
          model: 'Bajaj Activa 125'
        },
        documents: {
          licenseNumber: 'DL002',
          licenseExpiry: new Date('2026-06-30'),
          licenseVerified: true,
          insuranceNumber: 'INS002',
          insuranceExpiry: new Date('2025-06-30'),
          insuranceVerified: true
        },
        status: 'available',
        currentLocation: {
          latitude: 13.0050,
          longitude: 77.5700,
          updatedAt: new Date()
        },
        activeDeliveries: 1,
        completedDeliveries: 52,
        totalEarnings: 14200,
        todayEarnings: 650,
        rating: { average: 4.5, count: 52 },
        bankDetails: {
          accountNumber: '0987654321',
          ifscCode: 'HDFC0002',
          accountHolder: 'Vinod Singh'
        },
        isActive: true
      },
      {
        firstName: 'Deepak',
        lastName: 'Patel',
        email: 'deepak.delivery@example.com',
        phone: '9876543222',
        password: hashedPassword,
        role: 'delivery_agent',
        vehicle: {
          type: 'car',
          registrationNumber: 'KA03EF9012',
          model: 'Maruti Wagon R'
        },
        documents: {
          licenseNumber: 'DL003',
          licenseExpiry: new Date('2027-01-15'),
          licenseVerified: true,
          insuranceNumber: 'INS003',
          insuranceExpiry: new Date('2026-01-15'),
          insuranceVerified: true
        },
        status: 'available',
        currentLocation: {
          latitude: 12.8750,
          longitude: 77.5950,
          updatedAt: new Date()
        },
        activeDeliveries: 2,
        completedDeliveries: 38,
        totalEarnings: 10800,
        todayEarnings: 550,
        rating: { average: 4.8, count: 38 },
        bankDetails: {
          accountNumber: '1122334455',
          ifscCode: 'ICIC0003',
          accountHolder: 'Deepak Patel'
        },
        isActive: true
      }
    ]);

    console.log('✓ Created', deliveryAgents.length, 'delivery agents');

    // ==================== CREATE ORDERS ====================
    console.log('📝 Creating orders...');
    const orders = await Order.create([
      {
        userId: users[0]._id,
        pharmacyId: pharmacies[0]._id,
        deliveryAgentId: deliveryAgents[0]._id,
        items: [
          {
            inventoryId: inventoryItems[0]._id,
            medicineName: 'Aspirin 100mg',
            quantity: 2,
            price: 25,
            prescriptionRequired: false
          }
        ],
        subtotal: 50,
        totalAmount: 60,
        deliveryCharge: 10,
        discountApplied: 0,
        status: 'delivered',
        paymentStatus: 'paid',
        paymentMethod: 'card',
        deliveryAddress: users[0].addresses[0],
        estimatedDeliveryTime: new Date(Date.now() + 45 * 60000),
        actualDeliveryTime: new Date(),
        statusHistory: [
          {
            status: 'pending',
            timestamp: new Date(Date.now() - 100 * 60000),
            updatedBy: users[0]._id,
            notes: 'Order placed'
          },
          {
            status: 'confirmed',
            timestamp: new Date(Date.now() - 90 * 60000),
            updatedBy: pharmacies[0]._id,
            notes: 'Order confirmed'
          },
          {
            status: 'preparing',
            timestamp: new Date(Date.now() - 80 * 60000),
            updatedBy: pharmacists[0]._id,
            notes: 'Preparing medicine'
          },
          {
            status: 'ready',
            timestamp: new Date(Date.now() - 60 * 60000),
            updatedBy: pharmacists[0]._id,
            notes: 'Ready for dispatch'
          },
          {
            status: 'dispatched',
            timestamp: new Date(Date.now() - 30 * 60000),
            updatedBy: deliveryAgents[0]._id,
            notes: 'Out for delivery'
          },
          {
            status: 'delivered',
            timestamp: new Date(),
            updatedBy: deliveryAgents[0]._id,
            notes: 'Delivered successfully'
          }
        ],
        rating: { score: 5, review: 'Excellent service!', ratedAt: new Date() }
      },
      {
        userId: users[1]._id,
        pharmacyId: pharmacies[1]._id,
        deliveryAgentId: deliveryAgents[1]._id,
        items: [
          {
            inventoryId: inventoryItems[4]._id,
            medicineName: 'Ibuprofen 400mg',
            quantity: 1,
            price: 30,
            prescriptionRequired: false
          }
        ],
        subtotal: 30,
        totalAmount: 40,
        deliveryCharge: 10,
        discountApplied: 0,
        status: 'dispatched',
        paymentStatus: 'pending',
        paymentMethod: 'cash',
        deliveryAddress: users[1].addresses[0],
        estimatedDeliveryTime: new Date(Date.now() + 20 * 60000),
        statusHistory: [
          {
            status: 'pending',
            timestamp: new Date(Date.now() - 50 * 60000),
            updatedBy: users[1]._id,
            notes: 'Order placed'
          },
          {
            status: 'confirmed',
            timestamp: new Date(Date.now() - 40 * 60000),
            updatedBy: pharmacies[1]._id,
            notes: 'Confirmed'
          },
          {
            status: 'preparing',
            timestamp: new Date(Date.now() - 30 * 60000),
            updatedBy: pharmacists[1]._id,
            notes: 'Preparing'
          },
          {
            status: 'ready',
            timestamp: new Date(Date.now() - 15 * 60000),
            updatedBy: pharmacists[1]._id,
            notes: 'Ready'
          },
          {
            status: 'dispatched',
            timestamp: new Date(Date.now() - 5 * 60000),
            updatedBy: deliveryAgents[1]._id,
            notes: 'On the way'
          }
        ]
      },
      {
        userId: users[2]._id,
        pharmacyId: pharmacies[2]._id,
        items: [
          {
            inventoryId: inventoryItems[6]._id,
            medicineName: 'Paracetamol 500mg',
            quantity: 3,
            price: 20,
            prescriptionRequired: false
          },
          {
            inventoryId: inventoryItems[7]._id,
            medicineName: 'Cetirizine 10mg',
            quantity: 1,
            price: 35,
            prescriptionRequired: false
          }
        ],
        subtotal: 95,
        totalAmount: 105,
        deliveryCharge: 10,
        discountApplied: 0,
        status: 'pending',
        paymentStatus: 'pending',
        paymentMethod: 'upi',
        deliveryAddress: users[2].addresses[0],
        estimatedDeliveryTime: new Date(Date.now() + 60 * 60000),
        statusHistory: [
          {
            status: 'pending',
            timestamp: new Date(),
            updatedBy: users[2]._id,
            notes: 'Order placed'
          }
        ]
      }
    ]);

    console.log('✓ Created', orders.length, 'orders');

    // ==================== CREATE TRANSACTIONS ====================
    console.log('📝 Creating transactions...');
    const transactions = await Transaction.create([
      {
        userId: users[0]._id,
        type: 'order_payment',
        amount: 60,
        orderId: orders[0]._id,
        method: 'card',
        status: 'completed',
        description: 'Payment for Order ' + orders[0].orderNumber
      },
      {
        userId: users[1]._id,
        type: 'credit',
        amount: 100,
        method: 'wallet',
        status: 'completed',
        description: 'Wallet top-up'
      }
    ]);

    console.log('✓ Created', transactions.length, 'transactions');

    // ==================== CREATE NOTIFICATIONS ====================
    console.log('📝 Creating notifications...');
    const notifications = await Notification.create([
      {
        recipientId: users[0]._id,
        recipientRole: 'user',
        type: 'delivery_update',
        title: 'Order Delivered',
        message: 'Your order ORD has been delivered successfully',
        orderId: orders[0]._id,
        isRead: true,
        readAt: new Date()
      },
      {
        recipientId: users[1]._id,
        recipientRole: 'user',
        type: 'order_status',
        title: 'Order on the way',
        message: 'Driver is on the way to deliver your order',
        orderId: orders[1]._id,
        isRead: false
      },
      {
        recipientId: users[2]._id,
        recipientRole: 'user',
        type: 'order_status',
        title: 'Order Confirmed',
        message: 'Your order has been confirmed. Pharmacist is preparing your medicines.',
        orderId: orders[2]._id,
        isRead: false
      },
      {
        recipientId: deliveryAgents[0]._id,
        recipientRole: 'delivery_agent',
        type: 'order_status',
        title: 'New Delivery',
        message: 'New order assigned for delivery',
        orderId: orders[0]._id,
        isRead: true,
        readAt: new Date()
      },
      {
        recipientId: pharmacists[0]._id,
        recipientRole: 'pharmacist',
        type: 'order_status',
        title: 'New Order',
        message: 'New order received, please prepare the medicines',
        orderId: orders[0]._id,
        isRead: true,
        readAt: new Date()
      }
    ]);

    console.log('✓ Created', notifications.length, 'notifications');

    // ==================== CREATE REVIEWS ====================
    console.log('📝 Creating reviews...');
    const reviews = await Review.create([
      {
        orderId: orders[0]._id,
        userId: users[0]._id,
        pharmacyId: pharmacies[0]._id,
        deliveryAgentId: deliveryAgents[0]._id,
        rating: 5,
        comment: 'Great service! Fast and professional delivery. Medicines were authentic.'
      }
    ]);

    console.log('✓ Created', reviews.length, 'reviews');

    console.log('\n✅ DATABASE SEEDING COMPLETED SUCCESSFULLY!\n');
    console.log('📊 Summary:');
    console.log(`  - Users: ${users.length}`);
    console.log(`  - Pharmacies: ${pharmacies.length}`);
    console.log(`  - Pharmacists: ${pharmacists.length}`);
    console.log(`  - Inventory Items: ${inventoryItems.length}`);
    console.log(`  - Delivery Agents: ${deliveryAgents.length}`);
    console.log(`  - Orders: ${orders.length}`);
    console.log(`  - Transactions: ${transactions.length}`);
    console.log(`  - Notifications: ${notifications.length}`);
    console.log(`  - Reviews: ${reviews.length}`);

    console.log('\n🔑 TEST CREDENTIALS:\n');
    console.log('Users:');
    console.log('  Email: rajesh@example.com | Phone: 9876543210 | Password: password123');
    console.log('  Email: priya@example.com | Phone: 9876543211 | Password: password123');
    console.log('  Email: amit@example.com | Phone: 9876543212 | Password: password123');
    console.log('\nPharmacists:');
    console.log('  Email: anil.pharma@example.com | Password: password123');
    console.log('  Email: neha.pharma@example.com | Password: password123');
    console.log('  Email: rajesh.pharma@example.com | Password: password123');
    console.log('\nDelivery Agents:');
    console.log('  Email: ravi.delivery@example.com | Phone: 9876543220 | Password: password123');
    console.log('  Email: vinod.delivery@example.com | Phone: 9876543221 | Password: password123');
    console.log('  Email: deepak.delivery@example.com | Phone: 9876543222 | Password: password123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    // Close connection
    await mongoose.connection.close();
    console.log('✓ MongoDB connection closed');
  }
}

// Run seeder
connectDB().then(() => seedDatabase());
