import { Icons } from '../icons';
import { Route } from '../../types';
import { store } from '../../store';

export function renderNavbar(currentRoute: string): string {
    const navItems = [
        { route: Route.HOME, label: 'Home', icon: Icons.Home },
        { route: Route.SEARCH, label: 'Search', icon: Icons.Search },
        { route: Route.EMERGENCY, label: 'Emergency', icon: Icons.Alert },
        { route: Route.DR_AI, label: 'Dr. AI', icon: Icons.User },
        { route: Route.CART, label: 'Cart', icon: Icons.Cart },
        { route: Route.TRACK, label: 'Track', icon: Icons.Box },
    ];

    const totalCartItems = store.cart.reduce((acc, item) => acc + item.quantity, 0);

    return `
    <nav class="sticky top-0 z-50 w-full glass border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between h-20 items-center">
                <!-- Logo -->
                <div class="flex items-center gap-3 cursor-pointer" onclick="window.location.hash='${Route.HOME}'">
                    <div class="p-2 bg-blue-50 rounded-xl">
                        ${Icons.Logo}
                    </div>
                    <div class="flex flex-col">
                        <span class="text-xl font-bold text-slate-900 tracking-tight">MedGuardian</span>
                        <span class="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Quantum Care</span>
                    </div>
                </div>

                <!-- Navigation -->
                <div class="hidden md:flex items-center gap-2 bg-slate-100/50 p-1.5 rounded-full border border-slate-200/50">
                    ${navItems.map(item => {
        const isActive = currentRoute === item.route;
        return `
                            <a href="#${item.route}" 
                               class="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${isActive
                ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/10'
                : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
            }">
                                ${isActive ? item.icon.replace('stroke="currentColor"', 'stroke="white"') : item.icon}
                                ${item.label}
                                ${item.route === Route.CART && totalCartItems > 0 ? `<span class="bg-blue-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">${totalCartItems}</span>` : ''}
                            </a>
                        `;
    }).join('')}
                </div>

                <!-- Settings/Profile -->
                <div class="flex items-center gap-4">
                     <button id="open-settings-btn" class="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                        ${Icons.Settings}
                    </button>
                    <div onclick="window.location.hash='${Route.ACCOUNT}'" class="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20 cursor-pointer hover:scale-105 transition-transform">
                        ${store.user.name ? store.user.name[0] : 'U'}
                    </div>
                </div>
            </div>
        </div>
    </nav>
    `;
}