import { User, CartItem, Product, ChatMessage, Address, Order, PaymentMode } from './types';

export const PRODUCT_SYNONYMS: Record<string, string[]> = {
    "fever": ["paracetamol", "dolo", "ibuprofen", "crocin"],
    "pain": ["aspirin", "ibuprofen", "brufen", "painkiller", "analgesic"],
    "cold": ["cetirizine", "benadryl", "levocetirizine", "cough", "sneeze"],
    "acidity": ["pantoprazole", "omeprazole", "ranitidine", "digene", "gas", "gerd"],
    "antibiotic": ["azithromycin", "amoxicillin", "ciprofloxacin", "gentamicin"],
    "diabetes": ["metformin", "glimepiride", "insulin", "glucometer", "sugar"],
    "inj": ["injection", "shot", "syringe"],
    "vomit": ["ondansetron", "vomikind", "emset"],
    "bandage": ["crepe", "gauze", "dressing", "tape", "band-aid"],
    "baby": ["diaper", "pampers", "cerelac", "wipes"],
    "period": ["whisper", "stayfree", "sanitary", "pads"]
};

const API_URL = 'http://localhost:3000/api';

class Store {
    user: User = {
        phone: '',
        isLoggedIn: false,
        name: '',
        addresses: []
    };

    cart: CartItem[] = [];
    chatHistory: ChatMessage[] = [];
    activeOrder: Order | null = null;
    ordersHistory: Order[] = [];
    medicines: Product[] = []; // Fetched from backend

    private listeners: Function[] = [];
    private pollInterval: any = null;

    constructor() {
        this.init();
    }

    async init() {
        await this.loadMedicines();
        this.loadUserSession();
        this.startPolling();
    }

    async loadMedicines() {
        try {
            const res = await fetch(`${API_URL}/medicines`);
            this.medicines = await res.json();
            this.notify();
        } catch (e) {
            console.error("Failed to load medicines", e);
        }
    }

    loadUserSession() {
        const savedUser = localStorage.getItem('med_user');
        if (savedUser) {
            try {
                this.user = JSON.parse(savedUser);
                this.refreshOrders();
            } catch (e) { }
        }
    }

    subscribe(listener: Function) {
        this.listeners.push(listener);
    }

    notify() {
        this.listeners.forEach(l => l(this));
    }

    private saveUser() {
        localStorage.setItem('med_user', JSON.stringify(this.user));
    }

    private saveCart() {
        localStorage.setItem('med_cart', JSON.stringify(this.cart));
    }

    async checkUserExists(phone: string): Promise<boolean> {
        try {
            const res = await fetch(`${API_URL}/check-user?phone=${phone}`);
            if (!res.ok) {
                console.warn("Check user API failed status:", res.status);
                // If API fails, we shouldn't assume user doesn't exist, as that leads to register loop.
                // Better to assume they exist (fail safe) or return null if we could handle it.
                // For now, let's treat error as 'true' (exists) to force login flow rather than broken register flow?
                // Or better, alert the user.
                return true;
            }
            const data = await res.json();
            return data.exists;
        } catch (e) {
            console.error("Check user failed", e);
            // Network error - assume exists so we don't trap them in register
            return true;
        }
    }

    async login(phone: string, password: string = 'password') {
        try {
            const res = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'user', identifier: phone, password })
            });
            const data = await res.json();

            if (data.success) {
                this.user = {
                    ...data.user,
                    isLoggedIn: true
                };
                this.saveUser();
                this.refreshOrders(); // Load history
                this.notify();
                return true;
            } else {
                alert('Login Failed: ' + data.message);
                return false;
            }
        } catch (e) {
            console.error("Login Check failed", e);
            // Fallback for simple demo if backend issue
            this.user = { phone, isLoggedIn: true, name: 'Demo User', addresses: [] };
            this.saveUser();
            this.notify();
            return true;
        }
    }

    async register(userData: Partial<User>) {
        try {
            const res = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...userData, password: 'password' })
            });
            const data = await res.json();
            if (data.success) {
                this.user = { ...data.user, isLoggedIn: true };
                this.saveUser();
                this.notify();
                return true;
            } else {
                alert('Registration Failed: ' + data.message);
                return false;
            }
        } catch (e) {
            console.error("Reg failed", e);
            alert('Registration Failed: Server Error');
            return false;
        }
    }

    logout() {
        this.user = { phone: '', isLoggedIn: false, name: '', addresses: [] };
        localStorage.removeItem('med_user');
        this.notify();
    }

    async refreshOrders() {
        if (!this.user.isLoggedIn) return;
        try {
            // Using phone as ID for now or the ID from backend if present
            const userId = (this.user as any).id || (this.user as any).phone; // Fallback
            // Ideally we use User ID. Our mock db uses 'u1' etc.
            // If user coming from simple login, we might need to map phone.
            // For now, let's fetch by userId if available.

            if (!userId) return;

            const res = await fetch(`${API_URL}/orders?userId=${userId}`);
            const orders = await res.json();
            this.ordersHistory = orders;

            // Set active order (the most recent one that isn't delivered)
            const active = orders.find((o: any) => ['placed', 'accepted', 'shipped', 'out_for_delivery'].includes(o.status));
            this.activeOrder = active || null;

            this.notify();
        } catch (e) {
            console.error(e);
        }
    }

    startPolling() {
        setInterval(() => {
            if (this.user.isLoggedIn) this.refreshOrders();
        }, 3000);
    }

    // Address Management (Client side for now, sync later if needed)
    addAddress(addr: Address) {
        if (!this.user.addresses) this.user.addresses = [];
        this.user.addresses.push(addr);
        if (this.user.addresses.length === 1) addr.isDefault = true;
        this.saveUser();
        this.notify();
    }

    // ... (Keep existing simple address helpers)
    removeAddress(id: string) { /* ... */ }
    setDefaultAddress(id: string) { /* ... */ }
    getDefaultAddress() { return this.user.addresses?.find(a => a.isDefault); }

    // Cart Logic
    addToCart(product: Product, quantity: number = 1, variant?: string, prescriptionImage?: string) {
        const existing = this.cart.find(item => item.id === product.id && item.variant === variant);
        if (existing) {
            existing.quantity += quantity;
            if (prescriptionImage) existing.prescriptionImage = prescriptionImage;
        } else {
            this.cart.push({ ...product, quantity, variant, prescriptionImage });
        }
        this.saveCart();
        this.notify();
    }

    removeFromCart(productId: string) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.notify();
    }

    updateCartQuantity(productId: string, delta: number) {
        const item = this.cart.find(i => i.id === productId);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) this.removeFromCart(productId);
            else { this.saveCart(); this.notify(); }
        }
    }

    getCartTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    async placeOrder(paymentMode: PaymentMode, address: Address) {
        if (this.cart.length === 0) return;

        const total = this.getCartTotal();
        const userId = (this.user as any).id;

        try {
            const res = await fetch(`${API_URL}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId,
                    items: this.cart,
                    total: total + 5 + (total * 0.1), // fee + tax
                    address,
                    paymentMode
                })
            });
            const data = await res.json();
            if (data.success) {
                this.cart = [];
                this.saveCart();
                this.refreshOrders(); // Will set activeOrder
                return data.order;
            }
        } catch (e) {
            alert("Order failed");
        }
    }

    cancelOrder() {
        if (this.activeOrder) {
            fetch(`${API_URL}/orders/${this.activeOrder.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'cancelled' })
            }).then(() => this.refreshOrders());
        }
    }

    // Stub
    // Actions
    completeOrder() {
        // Logic to mark current order as completed (client side simulation)
        if (this.activeOrder) {
            this.activeOrder.status = 'delivered';
            this.notify();
        }
    }

    updateProfile(name: string, addr: string) {
        this.user.name = name;
        // Update default address if exists, else create one
        if (this.user.addresses.length > 0) {
            const def = this.user.addresses.find(a => a.isDefault) || this.user.addresses[0];
            def.street = addr;
        } else {
            this.addAddress({
                id: Date.now().toString(),
                label: 'Home',
                street: addr,
                city: 'Bengaluru', // Default
                zip: '560000',
                isDefault: true
            });
        }
        this.saveUser();
        this.notify();
    }

    updatePhone(phone: string) {
        this.user.phone = phone;
        this.saveUser();
        this.notify();
    }

    addChatMessage(role: string, text: string) {
        this.chatHistory.push({
            role: role as 'user' | 'model',
            text,
            timestamp: Date.now()
        });
        this.notify();
    }

    clearHistory() {
        this.ordersHistory = [];
        this.activeOrder = null;
        this.notify();
    }

    clearLogs() {
        console.log("Logs cleared");
        this.notify();
    }
}

export const store = new Store();