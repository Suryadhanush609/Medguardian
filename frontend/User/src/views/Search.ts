import { store } from '../../store';
import { Icons } from '../icons';

export function renderSearch(): string {
    const medicines = store.medicines;

    return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 fade-in">
        <div class="mb-10 text-center max-w-2xl mx-auto">
            <h2 class="text-4xl font-bold text-slate-900 mb-4">Find Medicines & Pharmacies</h2>
            <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    ${Icons.Search}
                </div>
                <input type="text" id="search-input"
                    class="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none text-lg"
                    placeholder="Search for pills, syrups, or symptoms..."
                    autocomplete="off"
                >
                <!-- Search Dropdown -->
                <div id="search-results-dropdown" class="hidden absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-100 shadow-xl z-50 max-h-96 overflow-y-auto">
                    <!-- Results will be injected here -->
                </div>
            </div>
        </div>

        <!-- Professional Map Section -->
        <div class="mb-12">
            <div class="flex items-center justify-between mb-4 px-1">
                <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2">
                    ${Icons.MapPin} Nearby Pharmacies
                </h3>
                <span class="text-sm text-blue-600 font-semibold cursor-pointer hover:underline">View All Locations</span>
            </div>
            <div class="relative w-full h-[400px] rounded-3xl overflow-hidden border border-slate-200 shadow-lg shadow-slate-200/50">
                <div id="pharmacy-map" class="w-full h-full z-0"></div>
                
                <!-- Overlay Card (Visual Flourish) -->
                <div class="absolute bottom-4 left-4 bg-white/90 backdrop-blur p-4 rounded-2xl border border-white/50 shadow-lg max-w-xs z-[400] hidden md:block">
                    <div class="flex items-center gap-3">
                        <div class="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                        </div>
                        <div>
                            <div class="font-bold text-slate-900 text-sm">MedLife Central</div>
                            <div class="text-xs text-slate-500">Open 24 Hours • 0.4 mi</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="flex items-center gap-2 mb-6 px-1">
             <h3 class="text-lg font-bold text-slate-900">Popular Medicines</h3>
        </div>

        <div id="medicine-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            ${medicines.map(med => `
                <div class="medicine-card group bg-white rounded-3xl p-4 border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col" 
                     data-name="${med.name.toLowerCase()}" data-category="${med.category.toLowerCase()}">
                    <div class="relative h-48 w-full bg-slate-50 rounded-2xl overflow-hidden mb-4">
                        <img src="${med.image}" alt="${med.name}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" onerror="this.closest('.medicine-card').style.display='none'">
                        <div class="absolute top-3 right-3 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-900 shadow-sm">
                            ${med.category}
                        </div>
                        ${med.stock ? `<div class="absolute bottom-3 left-3 bg-green-500/90 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-bold text-white shadow-sm flex items-center gap-1">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                            ${med.stock} in stock
                        </div>` : ''}
                    </div>
                    
                    <div class="px-2 pb-2 flex-1 flex flex-col">
                        <div class="flex justify-between items-start mb-2">
                            <h3 class="text-xl font-bold text-slate-900 leading-tight">${med.name}</h3>
                            <span class="text-lg font-bold text-blue-600">₹${med.price}</span>
                        </div>
                        <p class="text-slate-500 text-sm mb-6 line-clamp-2">${med.description}</p>
                        
                        <button class="add-to-cart-btn mt-auto w-full bg-slate-900 text-white py-3 rounded-xl font-semibold hover:bg-blue-600 transition-colors flex items-center justify-center gap-2" data-id="${med.id}">
                            ${Icons.Plus} Add to Cart
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>
    </div>
    `;
}