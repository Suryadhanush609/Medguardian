
const API_URL = 'http://localhost:5000/api';

export const api = {
    login: async (phone: string, password: string) => {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone, password, role: 'delivery_agent' })
        });
        return await res.json();
    },

    register: async (data: any) => {
        // Driver registration isn't in unified backend yet, defaulting to success mock or stub
        return { success: true };
    },

    getAvailableOrders: async () => {
        const res = await fetch(`${API_URL}/orders?driverId=available`);
        return await res.json();
    },

    getMyOrders: async (driverId: string) => {
        const res = await fetch(`${API_URL}/orders?driverId=${driverId}`);
        return await res.json();
    },

    acceptOrder: async (orderId: string, driverId: string) => {
        const res = await fetch(`${API_URL}/orders/${orderId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'accepted', driverId })
        });
        return await res.json();
    },

    updateStatus: async (orderId: string, status: string) => {
        const res = await fetch(`${API_URL}/orders/${orderId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        return await res.json();
    }
};
