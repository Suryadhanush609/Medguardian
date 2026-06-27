
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'db.json');

app.use(cors());
app.use(bodyParser.json());

// --- Helper Functions ---
const readDb = () => {
    try {
        const data = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading DB:", err);
        return { users: [], pharmacists: [], drivers: [], medicines: [], orders: [] };
    }
};

const writeDb = (data) => {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
        console.error("Error writing DB:", err);
    }
};

// --- Auth Endpoints ---

app.post('/api/login', (req, res) => {
    const { type, identifier, password } = req.body; // identifier = phone/username
    const db = readDb();
    let user = null;

    if (type === 'user') {
        // Login by Phone
        user = db.users.find(u => u.phone === identifier);
        // Ensure strictly checks password if provided (simplifying for mock)
        if (user && user.password !== password) user = null;
    } else if (type === 'pharmacist') {
        user = db.pharmacists.find(u => u.username === identifier && u.password === password);
    } else if (type === 'driver') {
        user = db.drivers.find(u => (u.username === identifier || u.phone === identifier) && u.password === password);
    }

    if (user) {
        res.json({ success: true, user });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

app.post('/api/register', (req, res) => {
    const { name, phone, password, address } = req.body;
    const db = readDb();

    if (db.users.find(u => u.phone === phone)) {
        return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const newUser = {
        id: 'u' + Date.now(),
        name,
        phone,
        password: password || 'password', // Default for mock
        role: 'user',
        addresses: [{
            id: 'addr' + Date.now(),
            label: 'Home',
            street: address,
            city: 'Bangalore',
            zip: '560001',
            isDefault: true
        }]
    };

    db.users.push(newUser);
    writeDb(db);
    res.json({ success: true, user: newUser });
});

app.get('/api/check-user', (req, res) => {
    const { phone } = req.query;
    const db = readDb();
    const exists = db.users.some(u => u.phone === phone);
    res.json({ exists });
});

// --- Data Endpoints ---

app.get('/api/medicines', (req, res) => {
    const db = readDb();
    res.json(db.medicines);
});

// --- Order Management ---

// Place Order
app.post('/api/orders', (req, res) => {
    const { userId, items, total, address, paymentMode } = req.body;
    const db = readDb();

    // Default Pharmacy (Mock)
    const pharmacyId = "p1";

    const newOrder = {
        id: 'ORD-' + Date.now(),
        userId,
        pharmacyId,
        driverId: null,
        items,
        total,
        status: 'placed', // initial status
        timestamp: Date.now(),
        paymentMode,
        deliveryAddress: address
    };

    db.orders.push(newOrder);
    writeDb(db);
    res.json({ success: true, order: newOrder });
});

// Get Orders (Filtered)
app.get('/api/orders', (req, res) => {
    const { userId, driverId, pharmacyId, status } = req.query;
    const db = readDb();
    let orders = db.orders;

    if (userId) {
        orders = orders.filter(o => o.userId === userId);
    }
    if (driverId) {
        // Driver sees assigned orders OR available orders (placed)
        if (driverId === 'available') {
            orders = orders.filter(o => o.status === 'placed');
        } else {
            orders = orders.filter(o => o.driverId === driverId);
        }
    }
    if (pharmacyId) {
        orders = orders.filter(o => o.pharmacyId === pharmacyId);
    }

    // sort by time desc
    orders.sort((a, b) => b.timestamp - a.timestamp);

    // Enrich with details if needed (mock join)
    orders = orders.map(o => {
        const pharmacy = db.pharmacists.find(p => p.id === o.pharmacyId);
        const driver = db.drivers.find(d => d.id === o.driverId);
        return { ...o, pharmacy, driver };
    });

    res.json(orders);
});

// Update Order Status
app.patch('/api/orders/:id', (req, res) => {
    const { id } = req.params;
    const { status, driverId } = req.body;
    const db = readDb();

    const orderIndex = db.orders.findIndex(o => o.id === id);
    if (orderIndex === -1) {
        return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const order = db.orders[orderIndex];

    if (status) order.status = status;
    if (driverId) order.driverId = driverId;

    db.orders[orderIndex] = order;
    writeDb(db);
    res.json({ success: true, order });
});


// Start Server
app.listen(PORT, () => {
    console.log(`Unified Backend running on http://localhost:${PORT}`);
});
