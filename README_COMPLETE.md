# 🏥 MedGuardian - Complete Medicine Delivery System

A comprehensive, production-ready medicine delivery platform with three independent portals for Users, Pharmacists, and Delivery Drivers.

## ✨ Features

### 🧑‍💼 User Portal
- ✅ **Mandatory Login** - Authentication required before any access
- ✅ **Medicine Search** - Search across all pharmacies and categories
- ✅ **Smart Ordering** - Add medicines to cart from multiple pharmacies
- ✅ **Real-time Tracking** - Track delivery in progress
- ✅ **Order History** - View all past orders and status
- ✅ **Ratings & Reviews** - Rate pharmacies and deliveries
- ✅ **Multiple Addresses** - Save multiple delivery addresses
- ✅ **Wallet System** - Add credits and pay with balance

### 💊 Pharmacist Portal
- ✅ **Mandatory Login** - Email and password authentication
- ✅ **Order Queue** - See new orders in real-time
- ✅ **Order Management** - Confirm, prepare, and mark ready
- ✅ **Inventory Control** - Manage stock levels
- ✅ **Driver Assignment** - Assign drivers to orders
- ✅ **Analytics** - View order statistics and trends
- ✅ **Shift Management** - Set working hours and availability

### 🚗 Driver Portal  
- ✅ **Mandatory Login** - Phone/email and password authentication
- ✅ **Delivery Dashboard** - See all assigned deliveries
- ✅ **Accept/Reject** - Accept or decline delivery orders
- ✅ **GPS Tracking** - Update location in real-time
- ✅ **Map View** - View delivery routes and customer locations
- ✅ **Earnings Tracker** - Track daily and monthly earnings
- ✅ **Completion Workflow** - Mark deliveries as complete

### 🛡️ System Features
- ✅ **Unified Database** - MongoDB with organized schemas
- ✅ **Mock Data** - 3 users, 3 pharmacies, 8 medicines, 3 drivers
- ✅ **JWT Authentication** - Secure token-based auth
- ✅ **Real-time Notifications** - Notify all parties on status changes
- ✅ **Order Status History** - Complete audit trail
- ✅ **Error Handling** - Comprehensive error responses
- ✅ **CORS Enabled** - Works across all domains

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- **Node.js** v14+ - [Download](https://nodejs.org)
- **MongoDB** - [Download](https://www.mongodb.com/try/download/community)
- **npm** (comes with Node.js)

### 1. Start MongoDB
```bash
# Windows - If MongoDB is running as service, no action needed
# Or start manually:
mongod
```

### 2. Install & Start Backend
```bash
cd backend
npm install
npm run seed          # Populate with mock data
npm run dev           # Start API server (Port 5000)
```

### 3. Start Frontend Apps (in separate terminals)
```bash
# Terminal 2 - User Portal
cd frontend/User
npm install
npm run dev           # Port 3001

# Terminal 3 - Pharmacist Portal  
cd frontend/pharmacist_page
npm install
npm run dev           # Port 3003

# Terminal 4 - Driver Portal
cd frontend/Delivery_agent
npm install
npm run dev           # Port 3002
```

### 4. Access the System
- **Login Page**: http://localhost:3001/login.html
- **API Health**: http://localhost:5000/health

## 🔑 Test Credentials

### Users (User Portal)
```
Email: rajesh@example.com    | Phone: 9876543210 | Pass: password123
Email: priya@example.com     | Phone: 9876543211 | Pass: password123
Email: amit@example.com      | Phone: 9876543212 | Pass: password123
```

### Pharmacists (Pharmacist Portal)
```
Email: anil.pharma@example.com    | Pass: password123
Email: neha.pharma@example.com    | Pass: password123
Email: rajesh.pharma@example.com  | Pass: password123
```

### Drivers (Driver Portal)
```
Email: ravi.delivery@example.com   | Phone: 9876543220 | Pass: password123
Email: vinod.delivery@example.com  | Phone: 9876543221 | Pass: password123
Email: deepak.delivery@example.com | Phone: 9876543222 | Pass: password123
```

## 📊 Database Structure

### 9 Collections (MongoDB)
1. **Users** - Customers with addresses and wallet
2. **Pharmacies** - Pharmacy details and operating hours
3. **Pharmacists** - Licensed pharmacists with schedules
4. **Inventory** - Medicines with stock and pricing
5. **DeliveryAgents** - Drivers with vehicles and documents
6. **Orders** - Complete order lifecycle and history
7. **Transactions** - Payment and wallet records
8. **Notifications** - Real-time status updates
9. **Reviews** - Ratings and feedback

## 🔄 Order Workflow

```
1. USER PLACES ORDER
   └─ Search medicines → Select pharmacy → Checkout
   └─ System: Creates order in "pending" status
   └─ Notification: Sent to pharmacist

2. PHARMACIST CONFIRMS
   └─ Reviews order → Confirms
   └─ System: Status → "confirmed"
   └─ Notification: Sent to user "Order confirmed"

3. PHARMACIST PREPARES
   └─ Prepares medicines → Marks ready
   └─ System: Status → "preparing" → "ready"
   └─ Notifications: Updates sent to user

4. DRIVER ACCEPTS
   └─ Views new delivery → Accepts order
   └─ System: Status → "dispatched", Agent assigned
   └─ Notifications: Sent to user & pharmacist

5. DRIVER DELIVERS
   └─ Updates location → Arrives at user
   └─ Marks delivery complete
   └─ System: Status → "delivered"
   └─ Notification: Sent to user for rating

6. ORDER COMPLETE
   └─ All portals show "Delivered"
   └─ User can rate order
   └─ Earnings recorded for driver
```

## 🔐 Security

- ✅ JWT Token-based authentication
- ✅ Password hashing with bcryptjs
- ✅ Protected API endpoints
- ✅ CORS configuration
- ✅ Rate limiting (100 requests/15 min)
- ✅ Authorization checks per role

## 📁 Project Structure

```
medguardian/
├── backend/
│   ├── models/
│   │   └── index.js          # All MongoDB schemas
│   ├── server.js             # Express API server
│   ├── seed.js               # Mock data seeder
│   ├── package.json          # Dependencies
│   ├── .env.example          # Environment variables
│   └── DATABASE_SCHEMA.md    # Schema documentation
│
├── frontend/
│   ├── login.html            # Universal login page
│   ├── authService.js        # Shared auth service
│   │
│   ├── User/                 # User Portal
│   │   ├── login.html
│   │   ├── dashboard.html
│   │   ├── package.json
│   │   └── ...
│   │
│   ├── pharmacist_page/      # Pharmacist Portal
│   │   ├── login.html
│   │   ├── dashboard.html
│   │   ├── package.json
│   │   └── ...
│   │
│   └── Delivery_agent/       # Driver Portal
│       ├── login.html
│       ├── dashboard.html
│       ├── package.json
│       └── ...
│
├── SETUP_GUIDE.md            # Detailed setup instructions
├── API_DOCUMENTATION.md      # Complete API reference
└── README.md                 # This file
```

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/login        - Login (user/pharmacist/driver)
POST   /api/auth/register     - Register new user
```

### Orders
```
POST   /api/orders            - Create new order
GET    /api/orders/{id}       - Get order details
PUT    /api/orders/{id}/status - Update order status
PUT    /api/orders/{id}/assign-delivery - Assign driver
```

### Medicines
```
GET    /api/pharmacies        - List all pharmacies
GET    /api/pharmacies/{id}/medicines - Get pharmacy medicines
GET    /api/medicines/search  - Search medicines
```

### Users & Profiles
```
GET    /api/users/{id}        - Get user profile
PUT    /api/users/{id}        - Update profile
GET    /api/users/{id}/orders - Get user orders
```

### Notifications
```
GET    /api/notifications/{userId} - Get notifications
PUT    /api/notifications/{id}/read - Mark as read
```

**[Complete API Documentation →](./API_DOCUMENTATION.md)**

## 🧪 Testing the System

### Test Flow:
1. **Login as User** (rajesh@example.com / password123)
   - Search for "Aspirin" medicine
   - Place order from HealthCare Plus Pharmacy
   - See order in "pending" status

2. **Login as Pharmacist** (anil.pharma@example.com / password123)
   - See new order in dashboard
   - Click "Confirm" → order moves to "confirmed"
   - Click "Start Prep" → order moves to "preparing"
   - Click "Mark Ready" → order moves to "ready"

3. **Login as Driver** (ravi.delivery@example.com / password123)
   - See new delivery assignment
   - Click "Mark Delivered" → order moves to "delivered"
   - See earnings updated

4. **Login as User Again**
   - See order in "Delivered" status
   - Can now rate the order

## 📈 Scaling Features

### Ready for Production:
- ✅ Database indexing for performance
- ✅ JWT token expiration
- ✅ Transaction rollback support
- ✅ Error logging and monitoring
- ✅ Rate limiting and CORS
- ✅ Input validation

### Future Enhancements:
- 🔲 WebSocket real-time updates (Socket.io)
- 🔲 Google Maps integration
- 🔲 Payment gateway (Stripe/Razorpay)
- 🔲 SMS/Email notifications
- 🔲 Advanced analytics dashboard
- 🔲 Machine learning for route optimization
- 🔲 Mobile apps (React Native/Flutter)
- 🔲 Multi-language support

## 🐛 Troubleshooting

### MongoDB won't connect
```bash
# Check if MongoDB is running
mongod

# Or if installed as service, restart it
# Windows: services.msc → MongoDB Server → Restart
```

### Port already in use
```bash
# Change port in backend/.env
PORT=5001

# Or kill the process using the port
# Windows: netstat -ano | findstr :5000
```

### CORS errors
- Verify all three frontends are in backend/server.js CORS origins
- Clear browser cache and cookies
- Check browser console for exact error

### Authentication fails
- Verify test credentials are correct
- Check backend is running: http://localhost:5000/health
- Ensure JWT_SECRET in .env matches

## 📚 Documentation

- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Detailed installation guide
- **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)** - Complete API reference
- **[DATABASE_SCHEMA.md](./backend/DATABASE_SCHEMA.md)** - Database structure

## 💡 Key Implementation Details

### Authentication Flow
1. User submits credentials
2. Backend validates and creates JWT token
3. Token stored in localStorage
4. All requests include `Authorization: Bearer <token>`
5. Protected pages check token before rendering

### Order Creation
1. User selects medicines and pharmacy
2. System validates inventory availability
3. Order created with "pending" status
4. Notification sent to pharmacist
5. User sees order in dashboard

### Real-time Updates
- Notifications created on status changes
- Frontend polls `/notifications` endpoint
- Dashboards refresh every 20-30 seconds
- (Future: WebSocket for true real-time)

### Status Transitions
```
pending → confirmed → preparing → ready → dispatched → delivered
```

## 🎓 Learning Resources

- **Express.js**: https://expressjs.com
- **MongoDB**: https://docs.mongodb.com
- **JWT**: https://jwt.io
- **Mongoose**: https://mongoosejs.com

## 📞 Support

For issues:
1. Check browser console for frontend errors
2. Check server logs for backend errors
3. Verify MongoDB is running
4. Clear browser cache and localStorage
5. Restart all servers

## 📄 License

This project is provided as-is for educational purposes.

## 🎉 You're Ready!

Your complete medicine delivery system is now operational. 

**Next Steps:**
1. ✅ Start MongoDB
2. ✅ Start backend API
3. ✅ Start all three frontend portals
4. ✅ Test the complete order workflow
5. ✅ Customize for your needs

Happy coding! 🚀

---

**Created**: December 2024  
**Status**: ✅ Fully Functional - Ready for Testing
