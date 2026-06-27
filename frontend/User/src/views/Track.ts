
import { Icons } from '../icons';
import { Route } from '../../types';
import { store } from '../../store';

export function renderTrack(): string {
    const order = store.activeOrder;

    if (!order) {
        return `
        <div class="h-[calc(100vh-80px)] w-full flex flex-col items-center justify-center fade-in bg-white text-center p-6">
            <div class="h-32 w-32 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                    <line x1="12" y1="22.08" x2="12" y2="12"></line>
                </svg>
            </div>
            <h2 class="text-2xl font-bold text-slate-900 mb-2">No Active Orders</h2>
            <p class="text-slate-500 max-w-md mb-8">You don't have any orders in transit right now. Purchase medicines or consult Dr. AI to get started.</p>
            
            <a href="#${Route.SEARCH}" class="inline-flex items-center gap-2 bg-[#0B1C3E] text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl active:scale-[0.98]">
                ${Icons.Search} Order Medicines
            </a>
        </div>
        `;
    }

    const driver = order.driver;
    if (!driver) return '<div>Loading Order Details...</div>';

    // Status Logic
    let statusText = 'Confirming...';
    let statusSubtext = 'Please wait';
    let progressStep = 1;

    if (order.status === 'driver_assigned') {
        statusText = 'Heading to Pharmacy';
        statusSubtext = 'Driver accepted order';
        progressStep = 1;
    } else if (order.status === 'picking_up') {
        statusText = 'Picking Up Order';
        statusSubtext = 'Driver is at pharmacy';
        progressStep = 2;
    } else if (order.status === 'on_way') {
        statusText = 'Out for Delivery';
        statusSubtext = 'Driver is nearby';
        progressStep = 3;
    }

    return `
    <div class="relative h-[calc(100vh-80px)] w-full overflow-hidden flex flex-col">
        <!-- Map Container -->
        <div id="tracking-map" class="flex-1 w-full bg-slate-100 relative z-0"></div>

        <!-- Order Overlay Card -->
        <div class="absolute bottom-0 left-0 right-0 z-10 p-4 bg-gradient-to-t from-black/0 to-transparent pointer-events-none flex justify-center pb-6">
            <div id="track-card" class="bg-white/95 backdrop-blur-md border border-white/50 shadow-2xl rounded-3xl w-full max-w-md pointer-events-auto overflow-hidden animate-[slideUp_0.4s_ease-out] transition-all duration-300">
                
                <!-- Status Header (Toggleable) -->
                <div id="track-header" class="bg-slate-900 text-white px-5 py-3 flex items-center justify-between cursor-pointer active:bg-slate-800 transition-colors">
                    <div class="font-bold text-sm tracking-wide flex items-center gap-3">
                        <span class="animate-pulse w-2 h-2 bg-green-400 rounded-full"></span>
                        <div class="flex flex-col">
                            <span>${statusText.toUpperCase()}</span>
                            <span class="text-[10px] text-slate-400 font-normal">${statusSubtext}</span>
                        </div>
                    </div>
                     <div id="track-arrow" class="font-bold text-sm bg-white/10 px-2 py-1 rounded transition-transform duration-300 rotate-180">
                         ${Icons.ArrowRight.replace('width="20"', 'width="16" transform="rotate(-90)"')}
                    </div>
                </div>

                <!-- Collapsible Content -->
                <div id="track-details" class="">
                    <div class="p-5">
                        <!-- Driver Info -->
                        <div class="flex items-center gap-4 mb-5">
                            <div class="w-14 h-14 bg-slate-100 rounded-full border-2 border-slate-200 p-0.5 flex-shrink-0 relative">
                                <img src="${driver.image || 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop'}" class="w-full h-full rounded-full object-cover">
                            </div>
                            <div class="flex-1 min-w-0">
                                <h3 class="font-bold text-slate-900 text-base truncate">${driver.name}</h3>
                                <div class="flex items-center gap-2 text-xs text-slate-500">
                                    <span class="bg-slate-100 px-1.5 py-0.5 rounded font-medium text-slate-600">${driver.rating} ★</span>
                                    <span>•</span>
                                    <span class="truncate max-w-[120px]">${driver.vehicle}</span>
                                </div>
                            </div>
                            <a href="tel:${driver.phone}" class="w-10 h-10 bg-green-50 text-green-600 rounded-full flex items-center justify-center hover:bg-green-100 transition-colors shadow-sm border border-green-100">
                                ${Icons.Phone}
                            </a>
                        </div>

                        <!-- 3-Stage Progress Bar -->
                        <div class="mb-5">
                            <div class="flex items-center gap-2 mb-2">
                                <div class="h-1.5 flex-1 rounded-full ${progressStep >= 1 ? 'bg-green-500' : 'bg-slate-200'} transition-all duration-500"></div>
                                <div class="h-1.5 flex-1 rounded-full ${progressStep >= 2 ? 'bg-green-500' : 'bg-slate-200'} transition-all duration-500"></div>
                                <div class="h-1.5 flex-1 rounded-full ${progressStep >= 3 ? 'bg-green-500' : 'bg-slate-200'} transition-all duration-500"></div>
                            </div>
                            <div class="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                <span class="${progressStep >= 1 ? 'text-green-600' : ''}">Pickup</span>
                                <span class="${progressStep >= 2 ? 'text-green-600' : ''}">Picked Up</span>
                                <span class="${progressStep >= 3 ? 'text-green-600' : ''}">Delivery</span>
                            </div>
                        </div>

                        <!-- Actions -->
                        <div class="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                             <div class="text-xs font-bold text-slate-500">
                                Total: <span class="text-slate-900 text-sm">₹${order.total.toFixed(2)}</span>
                             </div>

                             ${(order.status === 'placed' || order.status === 'driver_assigned') ? `
                                <button id="cancel-order-btn" class="text-red-500 text-xs font-bold hover:bg-red-50 px-3 py-2 rounded-lg transition-colors border border-transparent hover:border-red-100">
                                    Cancel Order
                                </button>
                             ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Inline Script for Toggle -->
        <script>
            (function() {
                const header = document.getElementById('track-header');
                const details = document.getElementById('track-details');
                const arrow = document.getElementById('track-arrow');
                
                if(header && details && arrow) {
                    header.onclick = () => {
                        const isHidden = details.classList.contains('hidden');
                        if (isHidden) {
                            details.classList.remove('hidden');
                            arrow.style.transform = 'rotate(180deg)'; // Arrow points DOWN when open (to collapse)
                        } else {
                            details.classList.add('hidden');
                            arrow.style.transform = 'rotate(0deg)'; // Arrow points UP when closed (to expand)
                        }
                    };
                }

                // Poll for Debug Mode
                setInterval(() => {
                    if (window.debugMode) {
                        document.getElementById('dev-complete-btn')?.classList.remove('hidden');
                    }
                }, 1000);
            })();
        </script>

        <!-- DEV: Complete Order Button -->
        <button id="dev-complete-btn" class="hidden fixed bottom-4 right-4 bg-gray-800 text-white text-[10px] px-3 py-1.5 rounded-full z-[9999] opacity-70 hover:opacity-100 font-mono border border-gray-600 shadow-xl">
            DEV: Complete Order
        </button>
    </div>
    `;
}
