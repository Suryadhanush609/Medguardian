export interface Address {
    id: string;
    label: string; // e.g., 'Home', 'Work'
    street: string;
    city: string;
    zip: string;
    isDefault: boolean;
}

export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    image: string;
    category: string;
    stock?: number;
    variants?: string[];
    prescriptionRequired?: boolean;
    tags?: string[];
}

export interface CartItem extends Product {
    quantity: number;
    variant?: string;
    prescriptionImage?: string; // base64 or url
}

export interface User {
    phone: string;
    isLoggedIn: boolean;
    name?: string;
    email?: string;
    addresses: Address[];
}

export enum Route {
    HOME = 'home',
    LOGIN = 'login',
    REGISTER = 'register',
    SEARCH = 'search',
    CART = 'cart',
    TRACK = 'track',
    DR_AI = 'dr-ai',
    EMERGENCY = 'emergency',
    ACCOUNT = 'account'
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
    timestamp: number;
}

export interface Driver {
    name: string;
    phone: string;
    vehicle: string;
    rating: number;
    location: [number, number]; // Lat, Lng
    image?: string;
}

export type PaymentMode = 'COD' | 'UPI' | 'CARD';
export type OrderStatus = 'placed' | 'driver_assigned' | 'picking_up' | 'on_way' | 'delivered' | 'cancelled';

export interface Order {
    id: string;
    items: CartItem[];
    total: number;
    status: OrderStatus;
    driver?: Driver;
    pharmacy?: {
        name: string;
        address: string;
        location: [number, number];
    };
    tip?: number;
    timestamp: number;
    paymentMode?: PaymentMode;
    deliveryAddress?: Address;
    userPhone?: string;
}


// Global declaration for Leaflet
declare var L: any;