# MedGuardian Database Schema

## Collections Overview

### 1. **Users** (Customers)
```javascript
{
  _id: ObjectId,
  firstName: String,
  lastName: String,
  email: String (unique),
  phone: String (unique),
  password: String (hashed),
  role: "user",
  profile: {
    dateOfBirth: Date,
    gender: String,
    medicalHistory: [String],
    allergies: [String]
  },
  addresses: [{
    _id: ObjectId,
    label: String (Home/Work/Other),
    street: String,
    city: String,
    state: String,
    zipCode: String,
    coordinates: { latitude, longitude },
    isDefault: Boolean
  }],
  orders: [OrderId],
  wallet: {
    balance: Number,
    transactions: [TransactionId]
  },
  createdAt: Date,
  updatedAt: Date,
  isActive: Boolean
}
```

### 2. **Pharmacies**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  phone: String,
  registrationNumber: String (unique),
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    coordinates: { latitude, longitude }
  },
  operatingHours: {
    monday: { open: String, close: String },
    tuesday: { open: String, close: String },
    // ... all days
  },
  inventory: [InventoryItemId],
  orders: [OrderId],
  staff: {
    manager: {
      name: String,
      phone: String,
      email: String
    },
    pharmacists: [PharmacistId]
  },
  rating: {
    average: Number (0-5),
    count: Number,
    reviews: [ReviewId]
  },
  deliveryPartners: [DeliveryAgentId],
  licenses: [{
    number: String,
    expiryDate: Date,
    verified: Boolean
  }],
  createdAt: Date,
  updatedAt: Date,
  isActive: Boolean
}
```

### 3. **Pharmacists**
```javascript
{
  _id: ObjectId,
  firstName: String,
  lastName: String,
  email: String (unique),
  phone: String (unique),
  password: String (hashed),
  role: "pharmacist",
  pharmacyId: PharmacyId (required),
  license: {
    number: String,
    expiryDate: Date,
    verified: Boolean
  },
  qualifications: [String],
  shiftsWorking: {
    monday: { start: String, end: String },
    // ... all days
  },
  ordersProcessed: [OrderId],
  rating: {
    average: Number,
    count: Number
  },
  createdAt: Date,
  updatedAt: Date,
  isActive: Boolean,
  currentStatus: String (available/busy/offline)
}
```

### 4. **DeliveryAgents**
```javascript
{
  _id: ObjectId,
  firstName: String,
  lastName: String,
  email: String (unique),
  phone: String (unique),
  password: String (hashed),
  role: "delivery_agent",
  vehicle: {
    type: String (bike/scooter/car/bicycle),
    registrationNumber: String,
    model: String
  },
  documents: {
    licenseNumber: String,
    licenseExpiry: Date,
    licenseVerified: Boolean,
    insuranceNumber: String,
    insuranceExpiry: Date,
    insuranceVerified: Boolean
  },
  status: String (available/busy/offline),
  currentLocation: {
    latitude: Number,
    longitude: Number,
    updatedAt: Date
  },
  activeDeliveries: [OrderId],
  completedDeliveries: Number,
  totalEarnings: Number,
  todayEarnings: Number,
  rating: {
    average: Number,
    count: Number
  },
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    accountHolder: String
  },
  createdAt: Date,
  updatedAt: Date,
  isActive: Boolean
}
```

### 5. **Inventory Items**
```javascript
{
  _id: ObjectId,
  pharmacyId: PharmacyId,
  medicineName: String,
  genericName: String,
  manufacturer: String,
  category: String (Pain Relief/Antibiotics/Vitamins/etc),
  dosage: {
    strength: String (e.g., "500mg"),
    form: String (Tablet/Capsule/Syrup/Injection/Cream/Drops/Inhaler)
  },
  quantity: Number,
  minStockLevel: Number,
  price: Number,
  prescriptionRequired: Boolean,
  expiryDate: Date,
  batchNumber: String,
  sideEffects: [String],
  interactions: [String],
  storageInstructions: String,
  createdAt: Date,
  updatedAt: Date,
  isActive: Boolean
}
```

### 6. **Orders**
```javascript
{
  _id: ObjectId,
  orderNumber: String (unique, e.g., "ORD202512081234"),
  userId: UserId,
  pharmacyId: PharmacyId,
  deliveryAgentId: DeliveryAgentId (null initially),
  items: [{
    inventoryId: InventoryItemId,
    medicineName: String,
    quantity: Number,
    price: Number,
    prescriptionRequired: Boolean,
    prescriptionUrl: String
  }],
  totalAmount: Number,
  subtotal: Number,
  deliveryCharge: Number,
  discountApplied: Number,
  status: String (pending/confirmed/preparing/ready/dispatched/delivered/cancelled),
  paymentStatus: String (pending/paid/failed/refunded),
  paymentMethod: String (cash/card/upi/wallet),
  deliveryAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    coordinates: { latitude, longitude }
  },
  specialInstructions: String,
  estimatedDeliveryTime: Date,
  actualDeliveryTime: Date,
  statusHistory: [{
    status: String,
    timestamp: Date,
    updatedBy: UserId/PharmacistId/DeliveryAgentId,
    notes: String
  }],
  rating: {
    score: Number (1-5),
    review: String,
    ratedAt: Date
  },
  createdAt: Date,
  updatedAt: Date
}
```

### 7. **Transactions**
```javascript
{
  _id: ObjectId,
  userId: UserId,
  type: String (credit/debit/order_payment/refund),
  amount: Number,
  orderId: OrderId,
  method: String (cash/card/upi/wallet),
  status: String (pending/completed/failed),
  description: String,
  createdAt: Date,
  updatedAt: Date
}
```

### 8. **Notifications**
```javascript
{
  _id: ObjectId,
  recipientId: UserId/PharmacistId/DeliveryAgentId,
  recipientRole: String (user/pharmacist/delivery_agent/admin),
  type: String (order_status/delivery_update/alert/message),
  title: String,
  message: String,
  orderId: OrderId,
  isRead: Boolean,
  readAt: Date,
  createdAt: Date
}
```

### 9. **Reviews**
```javascript
{
  _id: ObjectId,
  orderId: OrderId,
  userId: UserId,
  pharmacyId: PharmacyId,
  deliveryAgentId: DeliveryAgentId,
  rating: Number (1-5),
  comment: String,
  images: [String],
  createdAt: Date,
  updatedAt: Date
}
```

## Key Relationships

- **User ↔ Orders**: One-to-Many (User has many Orders)
- **Pharmacy ↔ Inventory**: One-to-Many (Pharmacy has many Items)
- **Pharmacy ↔ Orders**: One-to-Many (Pharmacy fulfills many Orders)
- **Pharmacy ↔ Pharmacists**: One-to-Many (Pharmacy has many Pharmacists)
- **DeliveryAgent ↔ Orders**: One-to-Many (Agent delivers many Orders)
- **Order ↔ Inventory**: Many-to-Many (Order has many Items)

## Indexes for Performance

- Users: `email`, `phone`, `createdAt`
- Pharmacies: `email`, `city`, `coordinates` (2dsphere)
- Orders: `userId`, `pharmacyId`, `deliveryAgentId`, `status`, `createdAt`
- Inventory: `pharmacyId`, `medicineName`, `category`
- DeliveryAgents: `status`, `currentLocation` (2dsphere)

## Access Patterns by Role

### User Access:
- Can view: Their orders, pharmacies, inventory, their addresses
- Can create: Orders, reviews
- Can update: Their profile, addresses, orders (cancel if pending)

### Pharmacist Access:
- Can view: Orders for their pharmacy, inventory of their pharmacy
- Can update: Inventory quantities, order status (confirm, preparing, ready)
- Can see: Delivery agent assigned to order

### DeliveryAgent Access:
- Can view: Orders assigned to them, user delivery addresses
- Can update: Order status (dispatched, delivered), current location
- Can see: Pickup location (pharmacy) and delivery location (user)

### Admin Access:
- Can view: All orders, all users, all pharmacies, all agents, reports
- Can filter: By pharmacy, user, agent, date range, status
- Can generate: Sales reports, delivery metrics, user behavior analysis
