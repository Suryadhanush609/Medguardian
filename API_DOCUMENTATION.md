# MedGuardian API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

All endpoints (except `/auth/*`) require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Obtaining a Token

**POST** `/auth/login`

Request:
```json
{
  "email": "user@example.com",
  "phone": "9876543210",  // optional, only for users
  "password": "password123",
  "role": "user"  // user | pharmacist | delivery_agent
}
```

Response:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "mongodb_id",
    "firstName": "Rajesh",
    "lastName": "Kumar",
    "email": "rajesh@example.com",
    "phone": "9876543210",
    "role": "user"
  },
  "message": "Login successful"
}
```

---

## Authentication Endpoints

### Register New User
**POST** `/auth/register`

Request:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "securepassword123",
  "role": "user"
}
```

Response:
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": { /* user object */ },
  "message": "Registration successful"
}
```

---

## User Endpoints

### Get User Profile
**GET** `/users/{userId}`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "success": true,
  "user": {
    "_id": "user_id",
    "firstName": "Rajesh",
    "lastName": "Kumar",
    "email": "rajesh@example.com",
    "phone": "9876543210",
    "role": "user",
    "profile": {
      "dateOfBirth": "1990-05-15",
      "gender": "male",
      "medicalHistory": ["Diabetes", "Hypertension"],
      "allergies": ["Penicillin"]
    },
    "addresses": [
      {
        "_id": "addr_id",
        "label": "home",
        "street": "123 Main Street",
        "city": "Bangalore",
        "state": "Karnataka",
        "zipCode": "560001",
        "coordinates": { "latitude": 12.9716, "longitude": 77.5946 },
        "isDefault": true
      }
    ],
    "wallet": { "balance": 500, "transactions": [] }
  }
}
```

### Update User Profile
**PUT** `/users/{userId}`

Headers:
```
Authorization: Bearer <token>
Content-Type: application/json
```

Request:
```json
{
  "firstName": "Rajesh",
  "lastName": "Kumar",
  "profile": {
    "dateOfBirth": "1990-05-15",
    "gender": "male",
    "medicalHistory": ["Diabetes"],
    "allergies": ["Penicillin"]
  },
  "addresses": [
    {
      "label": "home",
      "street": "456 New Street",
      "city": "Bangalore",
      "state": "Karnataka",
      "zipCode": "560002",
      "isDefault": true
    }
  ]
}
```

Response:
```json
{
  "success": true,
  "user": { /* updated user object */ },
  "message": "Profile updated"
}
```

### Get User's Orders
**GET** `/users/{userId}/orders`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "success": true,
  "orders": [
    {
      "_id": "order_id",
      "orderNumber": "ORD1702108234567",
      "userId": "user_id",
      "pharmacyId": { "_id": "pharmacy_id", "name": "HealthCare Plus Pharmacy" },
      "deliveryAgentId": { "_id": "agent_id", "firstName": "Ravi", "lastName": "Kumar" },
      "items": [
        {
          "inventoryId": "med_id",
          "medicineName": "Aspirin 100mg",
          "quantity": 2,
          "price": 25,
          "prescriptionRequired": false
        }
      ],
      "totalAmount": 60,
      "subtotal": 50,
      "deliveryCharge": 10,
      "status": "delivered",
      "paymentStatus": "paid",
      "deliveryAddress": { /* address */ },
      "statusHistory": [ /* history */ ],
      "createdAt": "2024-12-08T10:30:00Z"
    }
  ]
}
```

---

## Pharmacy Endpoints

### Get All Pharmacies
**GET** `/pharmacies`

Query Parameters:
- `city` (optional): Filter by city
- `latitude` (optional): For location-based search
- `longitude` (optional): For location-based search

Response:
```json
{
  "success": true,
  "pharmacies": [
    {
      "_id": "pharmacy_id",
      "name": "HealthCare Plus Pharmacy",
      "email": "healthcareplus@example.com",
      "phone": "8800112233",
      "address": {
        "street": "100 Medical Street",
        "city": "Bangalore",
        "state": "Karnataka",
        "zipCode": "560001",
        "coordinates": { "latitude": 12.9700, "longitude": 77.5900 }
      },
      "operatingHours": { /* operating hours */ },
      "rating": { "average": 4.5, "count": 120 },
      "isActive": true
    }
  ]
}
```

### Get Pharmacy Details
**GET** `/pharmacies/{pharmacyId}`

Response:
```json
{
  "success": true,
  "pharmacy": { /* full pharmacy object */ }
}
```

---

## Medicine/Inventory Endpoints

### Get Medicines by Pharmacy
**GET** `/pharmacies/{pharmacyId}/medicines`

Query Parameters:
- `category` (optional): Pain Relief, Antibiotics, Vitamins, etc.
- `search` (optional): Search by medicine name

Response:
```json
{
  "success": true,
  "medicines": [
    {
      "_id": "medicine_id",
      "pharmacyId": "pharmacy_id",
      "medicineName": "Aspirin 100mg",
      "genericName": "Acetylsalicylic Acid",
      "manufacturer": "Cipla Ltd",
      "category": "Pain Relief",
      "dosage": { "strength": "100mg", "form": "Tablet" },
      "quantity": 150,
      "minStockLevel": 20,
      "price": 25,
      "prescriptionRequired": false,
      "expiryDate": "2026-12-31",
      "batchNumber": "BATCH001",
      "sideEffects": ["Stomach upset"],
      "interactions": ["Ibuprofen"],
      "isActive": true
    }
  ]
}
```

### Search Medicines Across Pharmacies
**GET** `/medicines/search`

Query Parameters:
- `name` (required): Medicine name to search
- `category` (optional): Filter by category
- `city` (optional): Filter by city

Response:
```json
{
  "success": true,
  "medicines": [
    {
      /* medicine object with populated pharmacyId */
    }
  ]
}
```

### Update Inventory (Pharmacist Only)
**PUT** `/pharmacists/{pharmacyId}/inventory/{itemId}`

Headers:
```
Authorization: Bearer <token>
Content-Type: application/json
```

Request:
```json
{
  "quantity": 100,
  "minStockLevel": 15
}
```

Response:
```json
{
  "success": true,
  "item": { /* updated inventory item */ },
  "message": "Inventory updated"
}
```

---

## Order Endpoints

### Create Order
**POST** `/orders`

Headers:
```
Authorization: Bearer <token>
Content-Type: application/json
```

Request:
```json
{
  "userId": "user_id",
  "pharmacyId": "pharmacy_id",
  "items": [
    {
      "inventoryId": "medicine_id",
      "quantity": 2
    }
  ],
  "deliveryAddress": {
    "street": "123 Main Street",
    "city": "Bangalore",
    "state": "Karnataka",
    "zipCode": "560001",
    "coordinates": { "latitude": 12.9716, "longitude": 77.5946 }
  },
  "paymentMethod": "card",
  "specialInstructions": "Please ring bell twice"
}
```

Response:
```json
{
  "success": true,
  "order": {
    "_id": "order_id",
    "orderNumber": "ORD1702108234567",
    "userId": "user_id",
    "pharmacyId": "pharmacy_id",
    "items": [ /* items with details */ ],
    "subtotal": 50,
    "totalAmount": 60,
    "deliveryCharge": 10,
    "status": "pending",
    "paymentStatus": "paid",
    "deliveryAddress": { /* address */ },
    "statusHistory": [
      {
        "status": "pending",
        "timestamp": "2024-12-08T10:30:00Z",
        "notes": "Order placed"
      }
    ],
    "createdAt": "2024-12-08T10:30:00Z"
  },
  "message": "Order created successfully"
}
```

### Get Order Details
**GET** `/orders/{orderId}`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "success": true,
  "order": { /* full order object with populated references */ }
}
```

### Update Order Status
**PUT** `/orders/{orderId}/status`

Headers:
```
Authorization: Bearer <token>
Content-Type: application/json
```

Request:
```json
{
  "status": "confirmed",  // pending | confirmed | preparing | ready | dispatched | delivered | cancelled
  "notes": "Order confirmed by pharmacist"
}
```

Response:
```json
{
  "success": true,
  "order": { /* updated order */ },
  "message": "Order status updated"
}
```

**Status Flow:**
```
User Places Order
        ↓
    pending
        ↓
Pharmacist Confirms
        ↓
    confirmed
        ↓
Pharmacist Prepares
        ↓
    preparing
        ↓
Pharmacist Marks Ready
        ↓
    ready
        ↓
Driver Accepts
        ↓
    dispatched
        ↓
Driver Delivers
        ↓
    delivered
```

### Assign Delivery Agent to Order
**PUT** `/orders/{orderId}/assign-delivery`

Headers:
```
Authorization: Bearer <token>
Content-Type: application/json
```

Request:
```json
{
  "deliveryAgentId": "driver_id"
}
```

Response:
```json
{
  "success": true,
  "order": { /* updated order */ },
  "message": "Delivery agent assigned"
}
```

---

## Pharmacist Endpoints

### Get Pharmacist Profile
**GET** `/pharmacists/{pharmacistId}`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "success": true,
  "pharmacist": {
    "_id": "pharmacist_id",
    "firstName": "Dr. Anil",
    "lastName": "Kumar",
    "email": "anil.pharma@example.com",
    "phone": "9988776655",
    "role": "pharmacist",
    "pharmacyId": "pharmacy_id",
    "license": { "number": "PHM001", "verified": true },
    "qualifications": ["B.Pharm", "M.Pharm"],
    "shiftsWorking": { /* shifts */ },
    "ordersProcessed": 45,
    "rating": { "average": 4.6, "count": 45 },
    "currentStatus": "available"
  }
}
```

### Get Orders for Pharmacist's Pharmacy
**GET** `/pharmacists/{pharmacistId}/orders`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "success": true,
  "orders": [ /* all orders for the pharmacy */ ]
}
```

---

## Delivery Agent Endpoints

### Get Delivery Agent Profile
**GET** `/delivery-agents/{agentId}`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "success": true,
  "agent": {
    "_id": "agent_id",
    "firstName": "Ravi",
    "lastName": "Kumar",
    "email": "ravi.delivery@example.com",
    "phone": "9876543220",
    "role": "delivery_agent",
    "vehicle": {
      "type": "bike",
      "registrationNumber": "KA01AB1234",
      "model": "Hero Honda Splendor"
    },
    "documents": { /* documents */ },
    "status": "available",
    "currentLocation": {
      "latitude": 12.9716,
      "longitude": 77.5946,
      "updatedAt": "2024-12-08T10:30:00Z"
    },
    "activeDeliveries": 1,
    "completedDeliveries": 45,
    "totalEarnings": 12500,
    "todayEarnings": 450,
    "rating": { "average": 4.7, "count": 45 },
    "bankDetails": { /* bank details */ }
  }
}
```

### Get Active Deliveries for Agent
**GET** `/delivery-agents/{agentId}/deliveries`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "success": true,
  "deliveries": [ /* orders with status: dispatched, ready */ ]
}
```

### Update Delivery Agent Location
**PUT** `/delivery-agents/{agentId}/location`

Headers:
```
Authorization: Bearer <token>
Content-Type: application/json
```

Request:
```json
{
  "latitude": 12.9716,
  "longitude": 77.5946
}
```

Response:
```json
{
  "success": true,
  "agent": { /* updated agent */ },
  "message": "Location updated"
}
```

---

## Notification Endpoints

### Get User Notifications
**GET** `/notifications/{userId}`

Headers:
```
Authorization: Bearer <token>
```

Query Parameters:
- Limit: 50 (default)

Response:
```json
{
  "success": true,
  "notifications": [
    {
      "_id": "notification_id",
      "recipientId": "user_id",
      "recipientRole": "user",
      "type": "order_status",
      "title": "Order Delivered",
      "message": "Your order has been delivered successfully",
      "orderId": "order_id",
      "isRead": false,
      "createdAt": "2024-12-08T10:30:00Z"
    }
  ]
}
```

### Mark Notification as Read
**PUT** `/notifications/{notificationId}/read`

Headers:
```
Authorization: Bearer <token>
Content-Type: application/json
```

Response:
```json
{
  "success": true,
  "notification": { /* updated notification */ }
}
```

---

## Health Check

### Check API Health
**GET** `/health`

Response:
```json
{
  "status": "healthy",
  "service": "MedGuardian API",
  "timestamp": "2024-12-08T10:30:00.000Z",
  "uptime": 3600.123
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Technical error details"
}
```

### Common Error Codes

| Status | Message | Description |
|--------|---------|-------------|
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Missing or invalid token |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Internal server error |

---

## Rate Limiting

- **Window**: 15 minutes
- **Limit**: 100 requests per IP
- Applied to all `/api/*` endpoints

---

## Example Workflow: Complete Order

```bash
# 1. User logs in
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "rajesh@example.com",
    "password": "password123",
    "role": "user"
  }'

# Response: { "token": "...", "user": { "_id": "user_id", ... } }

# 2. User searches for medicines
curl -X GET "http://localhost:5000/api/medicines/search?name=Aspirin" \
  -H "Authorization: Bearer <token>"

# 3. User creates order
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "userId": "user_id",
    "pharmacyId": "pharmacy_id",
    "items": [{"inventoryId": "med_id", "quantity": 2}],
    "deliveryAddress": { ... },
    "paymentMethod": "card"
  }'

# Response: { "order": { "_id": "order_id", "status": "pending", ... } }

# 4. Pharmacist views and confirms order
curl -X GET http://localhost:5000/api/pharmacists/pharmacist_id/orders \
  -H "Authorization: Bearer <pharmacist_token>"

curl -X PUT http://localhost:5000/api/orders/order_id/status \
  -H "Authorization: Bearer <pharmacist_token>" \
  -H "Content-Type: application/json" \
  -d '{ "status": "confirmed" }'

# 5. Driver accepts and updates location
curl -X PUT http://localhost:5000/api/delivery-agents/agent_id/location \
  -H "Authorization: Bearer <driver_token>" \
  -H "Content-Type: application/json" \
  -d '{ "latitude": 12.9716, "longitude": 77.5946 }'

# 6. Driver marks delivered
curl -X PUT http://localhost:5000/api/orders/order_id/status \
  -H "Authorization: Bearer <driver_token>" \
  -H "Content-Type: application/json" \
  -d '{ "status": "delivered", "notes": "Delivered successfully" }'

# 7. User checks order status
curl -X GET http://localhost:5000/api/users/user_id/orders \
  -H "Authorization: Bearer <user_token>"
```

---

## WebSocket Events (Future Enhancement)

```javascript
// Subscribe to order updates
socket.on('order:status:changed', (order) => {
  console.log('Order status updated:', order);
});

// Subscribe to notifications
socket.on('notification:new', (notification) => {
  console.log('New notification:', notification);
});

// Emit location update
socket.emit('delivery:location:update', { latitude, longitude });
```

---

## Testing with cURL

See the Examples section above for complete cURL examples.

---

## Support

For API issues or questions, check:
1. Request/response format
2. Authorization token validity
3. Server logs for detailed error messages
4. Database connectivity
