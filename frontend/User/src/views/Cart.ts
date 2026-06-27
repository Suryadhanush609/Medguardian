import { store } from '../../store';
import { Icons } from '../icons';
import { Route } from '../../types';

export function renderCart(): string {
    const items = store.cart;
    const total = store.getCartTotal();

    if (items.length === 0) {
        return `
        <div class="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 fade-in">
            <div class="h-24 w-24 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-6">
                ${Icons.Cart.replace('width="20"', 'width="40"').replace('height="20"', 'height="40"')}
            </div>
            <h2 class="text-2xl font-bold text-slate-900 mb-2">Your cart is empty</h2>
            <p class="text-slate-500 mb-8 max-w-md">Looks like you haven't added anything yet. Search for medicines or ask Dr. AI for help.</p>
            <a href="#${Route.SEARCH}" class="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors">
                Start Shopping
            </a>
        </div>
        `;
    }

    return `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 py-12 fade-in">
        <h2 class="text-3xl font-bold text-slate-900 mb-8">Shopping Cart <span class="text-slate-400 font-medium text-xl ml-2">(${items.length} items)</span></h2>
        
        <div class="flex flex-col lg:flex-row gap-12">
            <!-- Items List -->
            <div class="flex-1 space-y-6">
                ${items.map(item => `
                    <div class="flex gap-6 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm items-center">
                        <div class="h-24 w-24 bg-slate-50 rounded-2xl overflow-hidden flex-shrink-0">
                            <img src="${item.image}" class="w-full h-full object-cover">
                        </div>
                        <div class="flex-1">
                            <h3 class="text-lg font-bold text-slate-900">${item.name}</h3>
                            <p class="text-sm text-slate-500 mb-2">${item.description}</p>
                            <div class="text-blue-600 font-bold">₹${item.price}</div>
                        </div>
                        <div class="flex items-center gap-3 bg-slate-50 rounded-xl p-1">
                            <button class="cart-decrement p-2 bg-white rounded-lg shadow-sm hover:text-red-500 transition-colors" data-id="${item.id}">
                                ${item.quantity === 1 ? Icons.Trash : Icons.Minus}
                            </button>
                            <span class="w-4 text-center font-bold text-slate-900">${item.quantity}</span>
                            <button class="cart-increment p-2 bg-white rounded-lg shadow-sm hover:text-blue-500 transition-colors" data-id="${item.id}">
                                ${Icons.Plus}
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>

            <!-- Summary -->
            <div class="w-full lg:w-96">
                <div class="bg-white p-8 rounded-3xl border border-slate-100 shadow-lg sticky top-24">
                    <h3 class="text-xl font-bold text-slate-900 mb-6">Order Summary</h3>
                    
                    <div class="space-y-4 mb-6">
                        <div class="flex justify-between text-slate-500">
                            <span>Subtotal</span>
                            <span>₹${total.toFixed(2)}</span>
                        </div>
                        <div class="flex justify-between text-slate-500">
                            <span>Delivery Fee</span>
                            <span>₹5.00</span>
                        </div>
                        <div class="flex justify-between text-slate-500">
                            <span>Taxes</span>
                            <span>₹${(total * 0.1).toFixed(2)}</span>
                        </div>
                        <div class="h-px bg-slate-100 my-4"></div>
                        <div class="flex justify-between text-xl font-bold text-slate-900">
                            <span>Total</span>
                            <span>₹${(total + 5 + total * 0.1).toFixed(2)}</span>
                        </div>
                    </div>

                    <button id="checkout-btn" class="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10">
                        Checkout
                    </button>
                </div>
            </div>
        </div>
    </div>
    `;
}
