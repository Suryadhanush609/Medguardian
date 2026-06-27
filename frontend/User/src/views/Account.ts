import { store } from '../../store';
import { Icons } from '../icons';
import { Route } from '../../types';

export function renderAccount(): string {
    const user = store.user;
    return `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 py-12 fade-in">
        <h2 class="text-3xl font-bold text-slate-900 mb-8">My Account</h2>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <!-- Profile Card -->
            <div class="md:col-span-1">
                <div class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center">
                    <div class="h-24 w-24 mx-auto bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-500/20 mb-4">
                        ${user.name ? user.name[0] : 'U'}
                    </div>
                    <h3 class="text-xl font-bold text-slate-900">${user.name || 'User'}</h3>
                    <p class="text-slate-500 text-sm mb-6">${user.phone}</p>
                    
                    <button onclick="window.location.hash='${Route.LOGIN}'; setTimeout(() => store.logout(), 100);" class="w-full py-2 px-4 border border-red-100 text-red-600 bg-red-50 rounded-xl font-semibold hover:bg-red-100 transition-colors">
                        Sign Out
                    </button>
                </div>
            </div>

            <!-- Details Form -->
            <div class="md:col-span-2">
                <div class="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm mb-8">
                    <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        ${Icons.User} Personal Details
                    </h3>
                    <form id="profile-form" class="space-y-6">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div class="space-y-2">
                                <label class="text-sm font-semibold text-slate-700">Full Name</label>
                                <input type="text" id="profile-name" value="${user.name || ''}" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none">
                            </div>
                            <div class="space-y-2">
                                <label class="text-sm font-semibold text-slate-700">Phone</label>
                                <input type="text" value="${user.phone}" disabled class="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed">
                                <button type="button" id="change-phone-btn" class="text-xs text-blue-600 font-bold hover:underline">
                                    Change Phone Number
                                </button>
                            </div>
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-semibold text-slate-700">Delivery Address</label>
                            <textarea id="profile-address" rows="3" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none">${store.getDefaultAddress()?.street || ''}</textarea>
                        </div>
                        <div class="flex justify-end">
                            <button type="submit" class="bg-slate-900 text-white px-8 py-3 rounded-xl font-semibold hover:bg-slate-800 transition-colors">
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>

                <!-- Past Orders (Dynamic) -->
                <div class="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        ${Icons.Box} Recent Orders
                    </h3>
                    <div class="space-y-4">
                        ${store.ordersHistory.length === 0 ? `
                            <div class="text-center py-8 text-slate-500 text-sm">
                                No past orders found.
                            </div>
                        ` : store.ordersHistory.map(order => `
                            <div class="order-history-item flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 cursor-pointer rounded-2xl border border-slate-100 transition-all active:scale-[0.99]" data-order-id="${order.id}">
                                <div>
                                    <div class="font-bold text-slate-900">Order #${order.id.slice(-6)}</div>
                                    <div class="text-xs text-slate-500">
                                        ${new Date(order.timestamp).toLocaleDateString()} at ${new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                    <div class="text-xs font-bold text-slate-600 mt-1">₹${order.total.toFixed(2)}</div>
                                </div>
                                <span class="px-3 py-1 ${order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'} rounded-full text-xs font-bold capitalize">
                                    ${order.status.replace('_', ' ')}
                                </span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;
}