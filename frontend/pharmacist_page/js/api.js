
/* API Client - Connected to Unified Backend */

const API_URL = 'http://localhost:5000/api';

// Helper for delays to simulate network if needed, but we have real network now
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const api = {
  // Inventory (Medicines)
  getInventory: async () => {
    try {
      const res = await fetch(`${API_URL}/medicines`);
      const medicines = await res.json();
      // Map to pharmacist inventory format if needed
      return medicines.map(m => ({
        ...m,
        // Ensure properties match what UI expects
        quantity: m.stock || 0,
        status: m.stock < 100 ? 'low-stock' : 'in-stock',
        reorderLevel: 100
      }));
    } catch (e) {
      console.error("Fetch Inv Error", e);
      return [];
    }
  },

  // Orders
  getOrders: async () => {
    try {
      // Fetch orders for pharmacy p1 (Mock ID)
      const res = await fetch(`${API_URL}/orders?pharmacyId=p1`);
      let orders = await res.json();

      // Transform for UI (needs customer name etc)
      return orders.map(o => ({
        id: o.id,
        customer: o.userId, // In real app, would fetch user details
        customerPhone: o.userPhone || 'N/A',
        destination: o.deliveryAddress?.street || 'Local Delivery',
        total: o.total,
        status: o.status,
        date: new Date(o.timestamp).toISOString(),
        driver: o.driver,
        items: o.items.map(i => ({
          name: i.name,
          quantity: i.quantity,
          price: i.price
        }))
      }));
    } catch (e) {
      console.error("Fetch Orders Error", e);
      return [];
    }
  },

  updateOrderStatus: async (orderId, status) => {
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      return await res.json();
    } catch (e) {
      throw e;
    }
  },

  // Auth
  login: async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role: 'pharmacist' })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('currentUser', JSON.stringify(data.user));
        return data;
      } else {
        throw new Error(data.message || 'Login failed');
      }
    } catch (e) {
      throw new Error(e.message || 'Login failed');
    }
  },

  logout: async () => {
    localStorage.removeItem('currentUser');
    return { success: true };
  },

  // Stubs for other keys to prevent UI errors
  getDashboard: async () => ({ stats: [], recentActivity: [] }),
  getUserProfile: async () => ({ name: 'Pharmacist', role: 'Manager' }),
  getSettings: async () => ({}),
  updateSettings: async () => ({}),
  getDispatch: async () => [], // Dispatch is handled via orders status now

  // Create/Update operations (Mocked or Connected)
  addMedicine: async (data) => {
    // Stub
    return { success: true };
  },
  updateMedicine: async (id, data) => { return { success: true }; },
  deleteMedicine: async (id) => { return { success: true }; },
  getReports: async () => ({ summary: {}, data: [] }),

  // Sync Status Helper
  calculateStatus: (quantity, reorderLevel) => {
    if (quantity === 0) return 'out-of-stock';
    if (quantity <= reorderLevel) return 'low-stock';
    return 'in-stock';
  }
};

window.api = api; // Expose globally
console.log('API client loaded (Connected to Backend)');
