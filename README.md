# MedGuardian - Medicine Availability & Delivery System

## 🏗️ Architecture Overview

This is a distributed medicine availability and delivery platform with three independent frontend applications that communicate through a shared backend infrastructure.

### Frontend Applications

1. **User App** (Port 3001) - `frontend/User/`
   - Medicine search and availability check
   - Order placement and tracking
   - Account management
   - AI-powered health assistant (Dr. AI)
   - Emergency services

2. **Pharmacist App** (Port 3003) - `frontend/pharamacist/`
   - Inventory management
   - Order processing
   - Stock updates
   - Dispatch management
   - Reports and analytics

3. **Delivery Agent App** (Port 3002) - `frontend/Delivery_agent/`
   - Delivery assignment
   - Route optimization
   - Order status updates
   - Delivery tracking

### Backend Services (To be implemented in `backend/`)

The backend will use a microservices architecture with:
- **Node.js** - Main backend services (User, Pharmacy, Order, Delivery)
- **FastAPI** - Analytics and ML-based services
- **MongoDB** - Primary database
- **Redis** - Caching and session management
- **RabbitMQ** - Message queue for inter-service communication
- **Elasticsearch** - Search indexing
- **Logstash** - Log aggregation
- **Prometheus** - Monitoring and metrics
- **JWT** - Authentication across all services

---

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

Install dependencies for all three frontends:

```powershell
# Install User app dependencies
cd frontend/User
npm install

# Install Pharmacist app dependencies
cd ../pharamacist
npm install

# Install Delivery Agent app dependencies
cd ../Delivery_agent
npm install
```

### Running All Three Frontends

#### Option 1: Run each in a separate terminal

**Terminal 1 - User App (Port 3001):**
```powershell
cd frontend/User
npm run dev
```
Access at: http://localhost:3001

**Terminal 2 - Pharmacist App (Port 3003):**
```powershell
cd frontend/pharamacist
npm run dev
```
Access at: http://localhost:3003

**Terminal 3 - Delivery Agent App (Port 3002):**
```powershell
cd frontend/Delivery_agent
npm run dev
```
Access at: http://localhost:3002

#### Option 2: Run all simultaneously (using PowerShell)

```powershell
# From the root directory
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend/User; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend/Delivery_agent; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend/pharamacist; npm run dev"
```

---

## 📁 Project Structure

```
med/
├── backend/                    # Backend services (to be implemented)
│   ├── user-service/          # User authentication & management
│   ├── pharmacy-service/      # Pharmacy & medicine management
│   ├── order-service/         # Order processing
│   ├── delivery-service/      # Delivery management
│   └── analytics-service/     # Analytics & reporting (FastAPI)
│
└── frontend/                   # Frontend applications
    ├── User/                   # User-facing app (Port 3001)
    │   ├── index.html
    │   ├── App.ts
    │   ├── package.json
    │   ├── vite.config.ts
    │   ├── src/
    │   │   └── views/         # UI components
    │   └── services/          # API services
    │
    ├── pharamacist/           # Pharmacist app (Port 3003)
    │   ├── index.html
    │   ├── login.html
    │   ├── orders.html
    │   ├── inventory.html
    │   ├── dispatch.html
    │   ├── package.json
    │   ├── vite.config.js
    │   ├── js/               # JavaScript modules
    │   └── styles/           # CSS stylesheets
    │
    └── Delivery_agent/        # Delivery agent app (Port 3002)
        ├── index.html
        ├── index.tsx
        ├── package.json
        └── vite.config.ts
```

---

## 🛠️ Technology Stack

### Frontend
- **HTML5/CSS3** - Markup and styling
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool and dev server
- **Vanilla JS/TS** - No heavy frameworks for optimal performance

### Backend (Planned)
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **FastAPI** - Python microservices
- **JWT** - Authentication
- **MongoDB** - NoSQL database
- **Redis** - Caching layer
- **RabbitMQ** - Message broker
- **Elasticsearch** - Search engine
- **Logstash** - Log processing
- **Prometheus** - Monitoring

---

## 🔑 Key Features

### User App Features
- 🔍 Medicine search with real-time availability
- 🛒 Shopping cart and order placement
- 📍 Location-based pharmacy finder
- 🚚 Real-time delivery tracking
- 🤖 AI health assistant
- 🆘 Emergency medicine requests
- 👤 User profile management

### Pharmacist App Features
- 📦 Inventory management
- 📝 Order processing queue
- 📊 Stock level monitoring
- 🚛 Dispatch management
- 📈 Sales reports and analytics
- ⚙️ Settings and configuration

### Delivery Agent App Features
- 📋 Active delivery assignments
- 🗺️ Route optimization
- ✅ Delivery confirmation
- 📱 Real-time status updates
- 📍 GPS tracking integration

---

## 🔄 Inter-Frontend Communication

Currently, the frontends are independent. Once the backend is implemented:

1. **Shared Authentication** - JWT tokens will be used across all apps
2. **Real-time Updates** - WebSocket connections for live data
3. **Event-driven Architecture** - RabbitMQ for async communication
4. **Centralized API Gateway** - Single entry point for all services
5. **Redis Cache** - Shared cache for frequently accessed data

---

## 📝 Development Notes

### Current Status
✅ Frontend structure cleaned and organized  
✅ All three apps configured with unique ports  
✅ Vite build system configured for all apps  
✅ Backend dependencies removed from frontend  
⏳ Backend services to be implemented  
⏳ Database schema design  
⏳ API endpoints definition  
⏳ Authentication system  

### Next Steps
1. Design and implement backend microservices
2. Set up MongoDB database with schemas
3. Configure Redis for caching
4. Implement RabbitMQ message queues
5. Create API gateway
6. Implement JWT authentication
7. Connect frontends to backend APIs
8. Add Elasticsearch for search
9. Set up Logstash and Prometheus
10. Deploy and test end-to-end

---

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

---

## 📄 License

MIT License - See LICENSE file for details

---

## 📧 Contact

For questions or support, please create an issue in the repository.

---

**Built with ❤️ for better healthcare accessibility**
