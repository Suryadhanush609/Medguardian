
import { Route } from './types';
import { store, PRODUCT_SYNONYMS } from './store';
import { Icons } from './src/icons';

// Pages
import { renderNavbar } from './src/views/Navbar';
import { renderHome } from './src/views/Home';
import { renderLogin } from './src/views/Login';
import { renderRegister } from './src/views/Register';
import { renderSearch } from './src/views/Search';
import { renderCart } from './src/views/Cart';
import { renderTrack } from './src/views/Track';
import { renderDrAI } from './src/views/DrAI';
import { renderEmergency } from './src/views/Emergency';
import { renderAccount } from './src/views/Account';
import { startSimulation } from './src/simulator';

declare var L: any;

export class App {
    private root: HTMLElement;
    private currentRoute: string = Route.LOGIN; // Default to Login
    private map: any = null; // Leaflet map instance
    private globalListenersAttached: boolean = false;

    constructor(root: HTMLElement) {
        this.root = root;
        this.handleHashChange = this.handleHashChange.bind(this);
        this.render = this.render.bind(this);
    }

    init() {
        window.addEventListener('hashchange', this.handleHashChange);
        store.subscribe(this.render);

        // Initial route check
        const hash = window.location.hash.slice(1);
        if (hash) {
            this.currentRoute = hash;
        } else {
            // If user is already logged in (persisted), go to home, else login
            if (store.user.isLoggedIn) {
                window.location.hash = Route.HOME;
            } else {
                window.location.hash = Route.LOGIN;
            }
        }

        this.render();

        // Resume Driver Search if pending
        if (store.activeOrder && store.activeOrder.status === 'placed') {
            this.showDriverSearchModal();
        }
    }

    handleHashChange() {
        const hash = window.location.hash.slice(1);
        this.currentRoute = hash || Route.HOME;

        // if accessing Login page, clear previous session to ensure strict login
        if (this.currentRoute === Route.LOGIN && store.user.isLoggedIn) {
            store.logout();
            localStorage.removeItem('med_user');
            localStorage.removeItem('med_session_token');
            localStorage.removeItem('loggedInUser');
        }

        this.render();
    }

    render() {
        this.root.innerHTML = '';

        // Determine if we should show navbar
        const hideNavbarRoutes = [Route.LOGIN, Route.REGISTER];
        const showNavbar = !hideNavbarRoutes.includes(this.currentRoute as Route);

        if (showNavbar) {
            this.root.appendChild(this.createElementFromHTML(renderNavbar(this.currentRoute)));
        }

        const contentContainer = document.createElement('main');
        contentContainer.className = 'flex-1 relative w-full';

        let pageContent = '';

        // Route Guard: Strict Auth Check
        const isAuthPage = this.currentRoute === Route.LOGIN || this.currentRoute === Route.REGISTER;

        if (!store.user.isLoggedIn && !isAuthPage) {
            // Force Redirect to Login if not authenticated
            window.location.hash = Route.LOGIN;
            return;
        }



        switch (this.currentRoute) {
            case Route.LOGIN:
                pageContent = renderLogin();
                break;
            case Route.REGISTER:
                pageContent = renderRegister();
                break;
            case Route.HOME:
                pageContent = renderHome();
                break;
            case Route.SEARCH:
                pageContent = renderSearch();
                break;
            case Route.CART:
                pageContent = renderCart();
                break;
            case Route.TRACK:
                pageContent = renderTrack();
                break;
            case Route.DR_AI:
                pageContent = renderDrAI();
                break;
            case Route.EMERGENCY:
                pageContent = renderEmergency();
                break;
            case Route.ACCOUNT:
                pageContent = renderAccount();
                break;
            default:
                pageContent = renderHome();
        }

        contentContainer.appendChild(this.createElementFromHTML(pageContent));
        this.root.appendChild(contentContainer);

        this.attachEventListeners();

        // Initialize Maps based on route
        if (this.currentRoute === Route.SEARCH) {
            setTimeout(() => this.initSearchMap(), 100);
        } else if (this.currentRoute === Route.TRACK) {
            setTimeout(() => this.initTrackingMap(), 100);
        }
    }

    createElementFromHTML(htmlString: string): Node {
        const div = document.createElement('div');
        div.innerHTML = htmlString.trim();
        return div.firstChild || div;
    }

    private clearMap() {
        if (this.map) {
            this.map.off();
            this.map.remove();
            this.map = null;
        }
    }

    initSearchMap() {
        const mapContainer = document.getElementById('pharmacy-map');
        if (mapContainer && typeof L !== 'undefined') {
            this.clearMap();

            // Mock user location (NYC Center)
            const center: [number, number] = [40.7128, -74.0060];

            this.map = L.map('pharmacy-map', {
                center: center,
                zoom: 14,
                zoomControl: false,
                attributionControl: false
            });

            // Add professional, clean map tiles (CartoDB Positron)
            L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
                attribution: '',
                subdomains: 'abcd',
                maxZoom: 20
            }).addTo(this.map);

            // Custom Icon
            const pharmacyIcon = L.divIcon({
                className: 'custom-div-icon',
                html: `<div style="background-color: #2563eb; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                       </div>`,
                iconSize: [32, 32],
                iconAnchor: [16, 32],
                popupAnchor: [0, -32]
            });

            const userIcon = L.divIcon({
                className: 'custom-div-icon',
                html: `<div style="background-color: #ef4444; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"></div>`,
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            });

            // Add Markers
            L.marker(center, { icon: userIcon }).addTo(this.map).bindPopup("<b>You are here</b>").openPopup();

            const pharmacies = [
                { name: "MedLife Central", loc: [40.715, -74.002], address: "123 Broadway" },
                { name: "Quantum Pharmacy", loc: [40.710, -74.009], address: "45 Wall St" },
                { name: "HealthPlus Care", loc: [40.718, -74.008], address: "88 Canal St" },
                { name: "City Drugs 24/7", loc: [40.713, -73.998], address: "12 Bridge St" }
            ];

            pharmacies.forEach(p => {
                L.marker(p.loc as [number, number], { icon: pharmacyIcon })
                    .addTo(this.map)
                    .bindPopup(`<div style="font-family: Inter, sans-serif;">
                                    <h3 style="font-weight: 700; color: #0f172a; margin-bottom: 2px;">${p.name}</h3>
                                    <p style="color: #64748b; font-size: 12px; margin: 0;">${p.address}</p>
                                    <button style="margin-top: 8px; background: #2563eb; color: white; border: none; padding: 4px 12px; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer;">View Details</button>
                                </div>`);
            });
        }
    }

    initTrackingMap() {
        const mapContainer = document.getElementById('tracking-map');
        if (mapContainer && typeof L !== 'undefined') {
            this.clearMap();

            // Passive UI Listener & Dev Tools
            if ((window as any).trackInterval) clearInterval((window as any).trackInterval);
            (window as any).trackInterval = setInterval(() => {
                // 1. Dev Button Visibility
                const btn = document.getElementById('dev-complete-btn');
                if (btn && (window as any).debugMode) btn.classList.remove('hidden');

                // 2. Passive Status Check
                const raw = localStorage.getItem("activeOrder");
                if (raw) {
                    try {
                        const lsOrder = JSON.parse(raw);
                        if (store.activeOrder && lsOrder.status) {
                            const newStatus = lsOrder.status.toLowerCase();
                            const currentStatus = store.activeOrder.status.toLowerCase();

                            if (newStatus !== currentStatus) {
                                if (newStatus === 'delivered') {
                                    store.completeOrder();
                                    localStorage.removeItem("activeOrder"); // Clear stale data
                                } else {
                                    store.activeOrder.status = newStatus;
                                    store.notify();
                                }
                            }
                        }
                    } catch (e) {
                        console.error("Listener Error", e);
                    }
                }
            }, 2000);

            const userLoc: [number, number] = [40.7128, -74.0060];
            const pharmacyLoc: [number, number] = [40.7150, -74.0020];
            const driverLoc: [number, number] = [40.7139, -74.0040]; // In between

            this.map = L.map('tracking-map', {
                center: driverLoc,
                zoom: 16,
                zoomControl: false,
                attributionControl: false
            });

            L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
                attribution: '',
                subdomains: 'abcd',
                maxZoom: 20
            }).addTo(this.map);

            // Icons
            const userIcon = L.divIcon({
                className: 'custom-div-icon',
                html: `<div style="background-color: #ef4444; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.1);"></div>`,
                iconSize: [16, 16],
            });

            const pharmacyIcon = L.divIcon({
                className: 'custom-div-icon',
                html: `<div style="background-color: #2563eb; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                       </div>`,
                iconSize: [24, 24],
            });

            const driverIcon = L.divIcon({
                className: 'custom-div-icon',
                html: `<div style="position: relative;">
                         <div style="background-color: #10b981; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; border: 3px solid white; box-shadow: 0 8px 16px rgba(16, 185, 129, 0.3); z-index: 10;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                         </div>
                         <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: #10b981; border-radius: 50%; opacity: 0.3; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
                       </div>
                       <style>
                        @keyframes ping {
                            75%, 100% { transform: scale(2); opacity: 0; }
                        }
                       </style>`,
                iconSize: [40, 40],
                iconAnchor: [20, 20]
            });

            // Add Markers
            L.marker(userLoc, { icon: userIcon }).addTo(this.map).bindPopup("<b>Your Location</b>");
            L.marker(pharmacyLoc, { icon: pharmacyIcon }).addTo(this.map).bindPopup("<b>MedLife Central</b>");
            L.marker(driverLoc, { icon: driverIcon }).addTo(this.map).bindPopup(`<b>Driver (${store.activeOrder?.driver?.name || 'Assigned Driver'})</b>`).openPopup();

            // Draw Route (Dashed line)
            const latlngs = [
                pharmacyLoc,
                driverLoc,
                userLoc
            ];

            L.polyline(latlngs, {
                color: '#3b82f6',
                weight: 4,
                opacity: 0.6,
                dashArray: '10, 10',
                lineCap: 'round'
            }).addTo(this.map);

            // Fit bounds to show the whole route with padding
            this.map.fitBounds(L.latLngBounds(latlngs).pad(0.2));
        }
    }

    attachEventListeners() {
        // Settings Modal Listener
        const settingsBtn = document.getElementById('open-settings-btn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => this.showSettingsModal());
        }

        // Login Logic
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            const phoneInput = document.getElementById('phone') as HTMLInputElement;
            const phoneError = document.getElementById('phone-error');
            const otpInput = document.getElementById('otp') as HTMLInputElement;
            const loginError = document.getElementById('login-error');

            const sendOtpBtn = document.getElementById('send-otp-btn');
            const phoneSection = document.getElementById('phone-section');
            const otpSection = document.getElementById('otp-section');
            const displayPhone = document.getElementById('display-phone');
            const changeNumberBtn = document.getElementById('change-number-btn');

            let generatedOtp: string | null = null;

            // Phone Input Filter
            phoneInput?.addEventListener('input', () => {
                phoneInput.value = phoneInput.value.replace(/\D/g, '').substring(0, 10);
            });

            // OTP Input Filter
            otpInput?.addEventListener('input', () => {
                otpInput.value = otpInput.value.replace(/\D/g, '').substring(0, 4);
            });

            // 1. Send OTP Handler
            // 1. Send OTP Handler
            sendOtpBtn?.addEventListener('click', async () => {
                const phone = phoneInput.value;
                if (!/^[6-9]\d{9}$/.test(phone)) {
                    if (phoneError) {
                        phoneError.textContent = "Enter a valid Indian phone number";
                        phoneError.classList.remove('hidden');
                    }
                    return;
                } else {
                    if (phoneError) phoneError.classList.add('hidden');
                }

                // Check if User Exists
                const exists = await store.checkUserExists(phone);
                if (!exists) {
                    if (confirm("User not found. Would you like to create an account?")) {
                        // Pre-fill phone for register page
                        localStorage.setItem('med_reg_phone', phone);
                        window.location.hash = Route.REGISTER;
                    }
                    return;
                }

                // Generate OTP
                generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();

                // Mock SMS Alert
                alert(`MEDGUARDIAN SECURE LOGIN\n\nYour OTP is: ${generatedOtp}\n\nDo not share this code with anyone.`);

                // Switch UI
                if (phoneSection && otpSection && displayPhone) {
                    phoneSection.classList.add('hidden');
                    otpSection.classList.remove('hidden');
                    displayPhone.textContent = `+91 ${phone}`;
                    otpInput.value = '';
                    otpInput.focus();
                }
            });

            // 2. Change Number Handler
            changeNumberBtn?.addEventListener('click', () => {
                if (phoneSection && otpSection) {
                    otpSection.classList.add('hidden');
                    phoneSection.classList.remove('hidden');
                    if (loginError) loginError.classList.add('hidden');
                    phoneInput.focus();
                }
            });

            // 3. Verify & Login Handler
            // 3. Verify & Login Handler
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const otp = otpInput.value.trim();

                console.log('Verifying OTP. Entered:', otp, 'Generated:', generatedOtp);

                // Allow 1234 as master OTP for testing
                if (otp === generatedOtp || otp === '1234') {
                    // Success
                    const success = await store.login(phoneInput.value);
                    if (success) {
                        window.location.hash = Route.HOME;
                    }
                } else {
                    // Fail
                    if (loginError) {
                        loginError.classList.remove('hidden');
                        loginError.textContent = "Incorrect OTP. Please try again.";
                        otpInput.value = '';
                        otpInput.focus();
                    }
                }
            });
        }

        // Register Logic
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            const regPhoneInput = document.getElementById('reg-phone') as HTMLInputElement;
            const regPhoneError = document.getElementById('reg-phone-error');
            const checkbox = document.getElementById('confirm-check') as HTMLInputElement;
            const confirmError = document.getElementById('confirm-error');

            // Pre-fill phone if coming from login
            const prefill = localStorage.getItem('med_reg_phone');
            if (prefill && regPhoneInput) {
                regPhoneInput.value = prefill;
                localStorage.removeItem('med_reg_phone');
            }

            // Phone Input Filter
            regPhoneInput?.addEventListener('input', () => {
                regPhoneInput.value = regPhoneInput.value.replace(/\D/g, '').substring(0, 10);
            });

            registerForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const name = (document.getElementById('reg-name') as HTMLInputElement).value;
                const phone = regPhoneInput.value;
                const email = (document.getElementById('reg-email') as HTMLInputElement).value;

                // Address construction
                const house = (document.getElementById('addr-house') as HTMLInputElement).value;
                const door = (document.getElementById('addr-door') as HTMLInputElement).value;
                const street = (document.getElementById('addr-street') as HTMLInputElement).value;
                const landmark = (document.getElementById('addr-landmark') as HTMLInputElement).value;

                // Validate Phone
                if (!/^[6-9]\d{9}$/.test(phone)) {
                    if (regPhoneError) {
                        regPhoneError.textContent = "Enter valid Indian phone number";
                        regPhoneError.classList.remove('hidden');
                    }
                    return;
                } else {
                    if (regPhoneError) regPhoneError.classList.add('hidden');
                }

                // Validate Checkbox
                if (!checkbox.checked) {
                    if (confirmError) confirmError.classList.remove('hidden');
                    return;
                } else {
                    if (confirmError) confirmError.classList.add('hidden');
                }

                const fullAddress = `${house}, ${door}, ${street}${landmark ? ', Near ' + landmark : ''}`;

                // Create Account Directly (No Password)
                const success = await store.register({
                    name,
                    phone,
                    email,
                    address: fullAddress
                } as any);

                if (success) {
                    alert('Account created successfully! Logging you in...');
                    window.location.hash = Route.HOME;
                }
            });
        }

        // Account Profile Update Logic
        const profileForm = document.getElementById('profile-form');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = (document.getElementById('profile-name') as HTMLInputElement).value;
                const address = (document.getElementById('profile-address') as HTMLInputElement).value;

                store.updateProfile(name, address);
                alert('Profile updated successfully!');
            });
        }

        // Change Phone Button
        document.getElementById('change-phone-btn')?.addEventListener('click', () => {
            this.showChangePhoneModal();
        });

        // Emergency SOS Button
        const sosBtn = document.getElementById('sos-btn');
        if (sosBtn) {
            sosBtn.addEventListener('click', () => {
                const btn = sosBtn as HTMLButtonElement;
                const originalText = btn.innerHTML;
                btn.innerHTML = `${Icons.Alert} Request Sent!`;
                btn.classList.add('bg-green-600', 'border-green-600');
                btn.classList.remove('bg-red-600');

                alert(`EMERGENCY ALERT: Assistance has been dispatched to your location: ${store.getDefaultAddress()?.street || 'Unknown Location'}.`);

                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.classList.remove('bg-green-600', 'border-green-600');
                    btn.classList.add('bg-red-600');
                }, 3000);
            });
        }


        // Checkout Button Logic
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                if (store.cart.length === 0) {
                    alert('Your cart is empty');
                    return;
                }
                if (store.medicines.some(m => store.cart.some(c => c.id === m.id && m.prescriptionRequired && !c.prescriptionImage))) {
                    alert('Some items require a prescription. Please upload one.');
                    return;
                }
                this.showCheckoutModal();
            });
        }

        // Simple Add to Cart Listener for Grid (if not using Modal)
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = (e.currentTarget as HTMLElement).dataset.id;
                const product = store.medicines.find(m => m.id === id);
                if (product) {
                    this.showMedicineModal(product);
                }
            });
        });

        // Search Input Logic with Fuzzy Search
        const searchInput = document.getElementById('search-input') as HTMLInputElement;
        const searchDropdown = document.getElementById('search-results-dropdown');

        if (searchInput && searchDropdown) {
            // Close dropdown when clicking outside
            document.addEventListener('click', (e) => {
                if (!searchInput.contains(e.target as Node) && !searchDropdown.contains(e.target as Node)) {
                    searchDropdown.classList.add('hidden');
                }
            });

            searchInput.addEventListener('input', (e) => {
                const rawTerm = searchInput.value.toLowerCase().trim();

                // Expand synonyms
                let expandedTerms = [rawTerm];
                Object.entries(PRODUCT_SYNONYMS).forEach(([key, values]) => {
                    if (rawTerm.includes(key)) {
                        expandedTerms = [...expandedTerms, ...values];
                    }
                    // Reverse lookup: if typing "dolo", add "fever"
                    if (values.includes(rawTerm)) {
                        expandedTerms.push(key);
                    }
                });

                const cards = document.querySelectorAll('.medicine-card');

                // Grid Filter - Simple Inclusion check against expanded terms
                cards.forEach(card => {
                    const el = card as HTMLElement;
                    const name = (el.dataset.name || '').toLowerCase();
                    const category = (el.dataset.category || '').toLowerCase();
                    const visible = expandedTerms.some(t => name.includes(t) || category.includes(t));

                    if (visible) {
                        el.classList.remove('hidden');
                    } else {
                        el.classList.add('hidden');
                    }
                });

                // Dropdown Logic with Fuzzy & Synonyms
                if (rawTerm.length > 0) {
                    const matches = store.medicines.filter(m => {
                        const name = m.name.toLowerCase();
                        const category = m.category.toLowerCase();

                        // 1. Check strict synonym matches
                        if (expandedTerms.some(t => name.includes(t) || category.includes(t))) return true;

                        // 2. Check Tags
                        if (m.tags && m.tags.some(tag => expandedTerms.some(t => tag.includes(t)))) return true;

                        // 3. Fuzzy Match (Levenshtein) - Only for longer terms
                        const threshold = rawTerm.length > 6 ? 2 : (rawTerm.length > 3 ? 1 : 0);
                        if (threshold > 0) {
                            if (this.levenshteinDistance(rawTerm, name) <= threshold) return true;
                            // Check Levenshtein against tags too
                            if (m.tags && m.tags.some(tag => this.levenshteinDistance(rawTerm, tag) <= threshold)) return true;
                        }
                        return false;
                    });

                    searchDropdown.classList.remove('hidden');
                    searchDropdown.innerHTML = '';

                    if (matches.length > 0) {
                        matches.slice(0, 10).forEach(med => {
                            const item = document.createElement('div');
                            item.className = 'flex items-center gap-4 p-4 hover:bg-slate-50 cursor-pointer border-b border-slate-50 last:border-0 transition-colors';

                            const variantBadge = med.variants ? `<span class="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full ml-auto font-bold">${med.variants.length} Variants</span>` : '';
                            const rxBadge = med.prescriptionRequired ? `<span class="text-[10px] bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full font-bold border border-rose-200 ml-2">Rx</span>` : '';

                            item.innerHTML = `
                            <img src="${med.image}" onerror="this.src='/images/tab-1.jpg'" class="w-12 h-12 rounded-lg object-cover bg-slate-100">
                            <div class="flex-1">
                                    <div class="flex items-center">
                                        <h4 class="font-bold text-slate-900 text-sm">${med.name}</h4>
                                        ${rxBadge}
                                    </div>
                                <p class="text-xs text-slate-500">${med.category}</p>
                            </div>
                            <div class="text-right flex flex-col items-end">
                                <div class="font-bold text-blue-600 text-sm">₹${med.price}</div>
                                ${med.stock ? `<div class="text-[10px] text-green-600 font-bold">${med.stock} in stock</div>` : ''}
                                ${variantBadge}
                            </div>
                        `;
                            item.addEventListener('click', () => {
                                this.showMedicineModal(med);
                                searchDropdown.classList.add('hidden');
                                searchInput.value = ''; // Clear search on select
                            });
                            searchDropdown.appendChild(item);
                        });
                    } else {
                        searchDropdown.innerHTML = `
                        <div class="p-4 text-center text-slate-500 text-sm">
                            No medicines found matching "<b>${rawTerm}</b>"
                        </div>
                    `;
                    }
                } else {
                    searchDropdown.classList.add('hidden');
                }
            });
        }

        // Cart Actions
        document.querySelectorAll('.cart-increment').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = (e.currentTarget as HTMLElement).dataset.id;
                if (id) store.updateCartQuantity(id, 1);
            });
        });

        document.querySelectorAll('.cart-decrement').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = (e.currentTarget as HTMLElement).dataset.id;
                if (id) store.updateCartQuantity(id, -1);
            });
        });



        // Chat Interface
        const chatForm = document.getElementById('chat-form');
        if (chatForm) {
            chatForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const input = document.getElementById('chat-input') as HTMLInputElement;
                const text = input.value.trim();
                if (!text) return;

                store.addChatMessage('user', text);
                input.value = '';

                // Scroll to bottom
                const container = document.getElementById('chat-container');
                if (container) container.scrollTop = container.scrollHeight;

                // Simulate/Call AI
                const response = await import('./services/geminiService').then(m => m.generateDoctorResponse(text));
                store.addChatMessage('model', response);

                if (container) container.scrollTop = container.scrollHeight;
            });
        }

        // Cancel Order Button Logic
        const cancelOrderBtn = document.getElementById('cancel-order-btn');
        if (cancelOrderBtn) {
            cancelOrderBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to cancel your order?')) {
                    store.cancelOrder();
                    window.location.hash = Route.HOME;
                }
            });
        }

        // Global Event Delegation for Dynamic Elements (Tracking, Etc)
        if (!this.globalListenersAttached) {
            document.body.addEventListener('click', (e) => {
                const target = e.target as HTMLElement;

                // Checkout Button
                if (target.closest('#checkout-btn')) {
                    console.log('Checkout button clicked');
                    this.showCheckoutModal();
                }

                // Tracking Card Toggle
                const trackHeader = target.closest('#track-header');
                if (trackHeader) {
                    const details = document.getElementById('track-details');
                    const arrow = document.getElementById('track-arrow');
                    if (details && arrow) {
                        details.classList.toggle('hidden');
                        const isHidden = details.classList.contains('hidden');
                        arrow.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
                    }
                }

                // Cancel Order
                const cancelBtn = target.closest('#cancel-order-btn');
                if (cancelBtn) {
                    if (confirm('Are you sure you want to cancel your order?')) {
                        store.cancelOrder();
                        window.location.hash = Route.HOME;
                    }
                }

                // DEV: Complete Order Button Handler
                const devBtn = target.closest('#dev-complete-btn');
                if (devBtn) {
                    store.completeOrder();
                    alert("Order Completed (Dev Mode)");
                    window.location.hash = Route.HOME;
                }

                // Order History Item Click
                const historyItem = target.closest('.order-history-item');
                if (historyItem) {
                    const orderId = (historyItem as HTMLElement).dataset.orderId;
                    const order = store.ordersHistory.find(o => o.id === orderId);
                    if (order) {
                        this.showOrderDetailsV3(order);
                    }
                }
            });
            this.globalListenersAttached = true;
        }

    }

    private showOrderDetails(order: any) {
        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]';

        const driver = order.driver || { name: 'Unknown Driver', phone: '', vehicle: 'Standard Delivery', image: '' };

        overlay.innerHTML = `
            <div class="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
                <div class="bg-slate-900 p-6 text-white flex justify-between items-center">
                    <div>
                        <h3 class="font-bold text-lg">Order #${order.id.slice(-6)}</h3>
                        <p class="text-xs text-slate-400 opacity-80">${new Date(order.timestamp).toLocaleString()}</p>
                    </div>
                    <button id="close-history-modal" class="text-white/60 hover:text-white transition-colors">
                        ${Icons.X || '✕'}
                    </button>
                </div>
                
                <div class="p-6">
                    <div class="flex items-center gap-4 mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <div class="w-16 h-16 bg-white rounded-full border-2 border-slate-200 p-0.5 flex-shrink-0 relative overflow-hidden">
                            <img src="${driver.image || 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop'}" class="w-full h-full rounded-full object-cover">
                        </div>
                        <div class="flex-1 min-w-0">
                            <h3 class="font-bold text-slate-900 text-base truncate">${driver.name}</h3>
                            <p class="text-xs text-slate-500 mb-1">${driver.vehicle}</p>
                            <div class="flex items-center gap-1">
                                <span class="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full">4.8 ★</span>
                            </div>
                        </div>
                        <a href="tel:${driver.phone}" class="w-10 h-10 bg-green-50 text-green-600 rounded-full flex items-center justify-center hover:bg-green-100 transition-colors shadow-sm border border-green-100">
                             ${Icons.Phone}
                        </a>
                    </div>

                    <div class="space-y-3 mb-6">
                         <div class="flex justify-between items-center text-sm border-b border-slate-50 pb-3">
                            <span class="text-slate-500 font-medium">Status</span>
                            <span class="font-bold capitalize ${order.status === 'delivered' ? 'text-green-600' : 'text-blue-600'}">${order.status.replace('_', ' ')}</span>
                        </div>
                        <div class="flex justify-between items-center text-sm border-b border-slate-50 pb-3">
                            <span class="text-slate-500 font-medium">Items</span>
                            <span class="font-bold text-slate-900">${order.items.length} Items</span>
                        </div>
                         <div class="flex justify-between items-center text-sm border-b border-slate-50 pb-3">
                            <span class="text-slate-500 font-medium">Total Amount</span>
                            <span class="font-bold text-slate-900 text-lg">₹${order.total.toFixed(2)}</span>
                        </div>
                    </div>

                    <button class="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors" id="close-modal-btn">
                        Close
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const close = () => document.body.removeChild(overlay);
        overlay.querySelector('#close-history-modal')?.addEventListener('click', close);
        overlay.querySelector('#close-modal-btn')?.addEventListener('click', close);
    }

    private showReviewModal(data: any) {
        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]';
        overlay.innerHTML = `
            <div class="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
                <div class="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 class="font-bold text-slate-900 text-lg">Review Details</h3>
                    <button id="close-review" class="text-slate-400 hover:text-slate-600">
                        ${Icons.X || '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>'}
                    </button>
                </div>
                <div class="p-6 space-y-4">
                    <div class="space-y-1">
                        <label class="text-xs font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                        <p class="font-bold text-slate-900 text-lg">${data.name}</p>
                    </div>
                    <div class="space-y-1">
                        <label class="text-xs font-bold text-slate-400 uppercase tracking-wider">Mobile Number</label>
                        <p class="font-bold text-slate-900 text-lg">+91 ${data.phone}</p>
                    </div>
                    <div class="space-y-1">
                        <label class="text-xs font-bold text-slate-400 uppercase tracking-wider">Delivery Address</label>
                        <div class="bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <p class="text-slate-700 font-medium text-sm leading-relaxed">${data.address}</p>
                        </div>
                    </div>
                    <div class="bg-blue-50 text-blue-800 text-xs p-3 rounded-xl font-medium mt-4">
                        Please verifying that all details are correct. You can edit them by closing this window.
                    </div>
                </div>
                <div class="p-6 pt-2">
                    <button id="final-create-btn" class="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20">
                        Confirm & Create Account
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        document.getElementById('close-review')?.addEventListener('click', () => {
            document.body.removeChild(overlay);
        });

        document.getElementById('final-create-btn')?.addEventListener('click', () => {
            store.register({ name: data.name, phone: data.phone, address: data.address } as any);
            document.body.removeChild(overlay);
            window.location.hash = Route.HOME;
            // Maybe show a welcome toast?
        });
    }

    private showChangePhoneModal() {
        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]';
        overlay.innerHTML = `
            <div class="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="font-bold text-slate-900 text-lg">Change Phone Number</h3>
                     <button id="close-phone-modal" class="text-slate-400 hover:text-slate-600">
                        ${Icons.X || '✕'}
                    </button>
                </div>
                
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1 ml-1">New Phone Number</label>
                        <div class="relative flex items-center">
                             <span class="absolute left-4 text-slate-500 font-bold">+91</span>
                             <input type="tel" id="new-phone" maxlength="10" class="w-full pl-14 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900" placeholder="98765 43210">
                        </div>
                        <p id="new-phone-error" class="hidden text-xs text-red-500 font-bold mt-1 ml-1"></p>
                    </div>

                    <div id="otp-section" class="hidden space-y-4">
                        <div>
                             <label class="block text-xs font-semibold text-slate-700 mb-1 ml-1">Enter OTP</label>
                             <input type="text" id="verify-otp" maxlength="4" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900 tracking-widest text-center" placeholder="----">
                        </div>
                        <button id="submit-verify" class="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors">
                            Verify & Update
                        </button>
                    </div>

                    <button id="trigger-otp" class="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors">
                        Send OTP
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const closeBtn = overlay.querySelector('#close-phone-modal');
        const triggerBtn = overlay.querySelector('#trigger-otp') as HTMLButtonElement;
        const verifyBtn = overlay.querySelector('#submit-verify') as HTMLButtonElement;
        const phoneInput = overlay.querySelector('#new-phone') as HTMLInputElement;
        const phoneError = overlay.querySelector('#new-phone-error');
        const otpSection = overlay.querySelector('#otp-section');
        const otpInput = overlay.querySelector('#verify-otp') as HTMLInputElement;

        let generatedOtp: string | null = null;

        closeBtn?.addEventListener('click', () => document.body.removeChild(overlay));

        phoneInput.addEventListener('input', () => {
            phoneInput.value = phoneInput.value.replace(/\D/g, '').substring(0, 10);
        });

        triggerBtn.addEventListener('click', () => {
            const phone = phoneInput.value;
            if (!/^[6-9]\d{9}$/.test(phone)) {
                if (phoneError) {
                    phoneError.textContent = "Enter valid Indian phone number";
                    phoneError.classList.remove('hidden');
                }
                return;
            }
            if (phoneError) phoneError.classList.add('hidden');

            generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();
            alert(`MEDGUARDIAN OTP: ${generatedOtp}`);

            triggerBtn.classList.add('hidden');
            otpSection?.classList.remove('hidden');
            otpInput.focus();
        });

        verifyBtn.addEventListener('click', () => {
            if (otpInput.value === generatedOtp) {
                store.updatePhone(phoneInput.value);
                alert('Phone number updated successfully!');
                document.body.removeChild(overlay);
            } else {
                alert('Incorrect OTP. Please try again.');
                otpInput.value = '';
                otpInput.focus();
            }
        });
    }

    private levenshteinDistance(a: string, b: string): number {
        const matrix = [];
        for (let i = 0; i <= b.length; i++) matrix[i] = [i];
        for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
        for (let i = 1; i <= b.length; i++) {
            for (let j = 1; j <= a.length; j++) {
                if (b.charAt(i - 1) === a.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1));
                }
            }
        }
        return matrix[b.length][a.length];
    }

    private showMedicineModal(med: any) {
        // Cleanup existing
        document.querySelectorAll('.fixed.inset-0.z-50').forEach(el => el.remove());

        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]';

        let quantity = 1;
        let selectedVariant = med.variants && med.variants.length > 0 ? med.variants[0] : null;
        let uploadedPrescription: string | null = null;

        const variantHtml = med.variants && med.variants.length > 0 ? `
            <div class="mb-6">
                <label class="block text-sm font-bold text-slate-700 mb-2">Select Variant</label>
                <div class="flex flex-wrap gap-2">
                    ${med.variants.map((v: string) => `
                        <button class="variant-btn px-4 py-2 rounded-xl border-2 text-sm font-bold transition-all ${v === selectedVariant ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-200 text-slate-500 hover:border-slate-300'}" data-variant="${v}">
                            ${v}
                        </button>
                    `).join('')}
                </div>
            </div>
        ` : '';

        // Initial Button State
        const isRx = med.prescriptionRequired;
        const actionBtnText = isRx ? `${Icons.Lock || '🔒'} Upload Rx to Enable` : `${Icons.Plus || '+'} Add to Cart - ₹<span id="total-price">${med.price}</span>`;
        const actionBtnClass = isRx ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-slate-900 hover:bg-blue-600 shadow-blue-500/20 text-white';

        overlay.innerHTML = `
            <div class="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto transform scale-[1.02] transition-all">
                <div class="relative h-48 bg-slate-100">
                    <img src="${med.image}" class="w-full h-full object-cover">
                    <button id="close-med-modal" class="absolute top-4 right-4 bg-white/90 p-2 rounded-full text-slate-900 hover:bg-white shadow-sm transition-colors cursor-pointer z-10">
                        ${Icons.X || '✕'}
                    </button>
                    <div class="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-900 shadow-sm flex items-center gap-1">
                        ${med.category}
                        ${isRx ? `<span class="text-rose-600 bg-rose-50 px-1.5 rounded-md ml-1 border border-rose-100">Rx Required</span>` : ''}
                    </div>
                </div>
                
                <div class="p-6">
                    <div class="flex justify-between items-start mb-2">
                        <h3 class="text-xl font-bold text-slate-900 leading-tight pr-4">${med.name}</h3>
                        <span class="text-xl font-bold text-blue-600">₹${med.price}</span>
                    </div>
                    <p class="text-slate-500 text-sm mb-6 leading-relaxed">${med.description}</p>
                    
                    ${variantHtml}

                    <div class="bg-slate-50 rounded-2xl p-4 mb-6 border border-slate-100">
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-sm font-bold text-slate-700">Select Quantity</span>
                            ${med.stock ? `<span class="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-lg">${med.stock} Available</span>` : ''}
                        </div>
                        
                        <div class="flex items-center justify-between bg-white rounded-xl border border-slate-200 p-1">
                            <button id="qty-minus" class="w-10 h-10 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-colors font-bold text-lg">
                                −
                            </button>
                            <span id="qty-display" class="font-bold text-slate-900 text-lg w-12 text-center">${quantity}</span>
                            <button id="qty-plus" class="w-10 h-10 flex items-center justify-center text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-bold text-lg">
                                +
                            </button>
                        </div>
                        <p id="qty-error" class="hidden text-center text-xs text-red-500 font-bold mt-2">Quantity must be at least 1</p>
                    </div>

                    ${isRx ? `
                        <div class="bg-orange-50 border border-orange-100 rounded-xl p-4 mb-4">
                            <div class="flex gap-3 mb-3">
                                <div class="text-orange-500 mt-0.5">${Icons.Alert || '⚠️'}</div>
                                <div class="text-xs text-orange-800 leading-relaxed">
                                    <strong class="text-orange-900">Prescription Required</strong><br>
                                    Government regulations require a valid prescription for this medicine.
                                </div>
                            </div>

                            <div id="upload-status" class="hidden mb-3 text-sm text-green-700 font-bold bg-green-100 p-2 rounded-lg border border-green-200 flex items-center gap-2 animate-[fadeIn_0.3s]">
                                ${Icons.Check || '✓'} Prescription Attached
                            </div>

                            <div class="grid grid-cols-2 gap-3" id="rx-buttons-container">
                                <button id="upload-demo-btn" class="bg-white border border-orange-200 text-orange-600 py-2.5 rounded-xl text-xs font-bold hover:bg-orange-50 transition-colors shadow-sm">
                                   Demo Upload
                                </button>
                                <button id="trigger-upload-btn" class="bg-orange-100 border border-orange-200 text-orange-700 py-2.5 rounded-xl text-xs font-bold hover:bg-orange-200 transition-colors shadow-sm flex items-center justify-center gap-2">
                                   ${Icons.Upload || '↑'} Scan / Upload
                                </button>
                                <input type="file" id="rx-file-input" class="hidden" accept="image/*,.pdf">
                            </div>
                        </div>
                    ` : ''}

                    <button id="add-modal-btn" class="w-full ${actionBtnClass} py-4 rounded-xl font-bold text-lg transition-all shadow-xl flex items-center justify-center gap-2 transform active:scale-95 duration-200" ${isRx ? 'disabled' : ''}>
                        ${actionBtnText}
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const closeBtn = overlay.querySelector('#close-med-modal');
        const plusBtn = overlay.querySelector('#qty-plus');
        const minusBtn = overlay.querySelector('#qty-minus');
        const qtyDisplay = overlay.querySelector('#qty-display');
        const addBtn = overlay.querySelector('#add-modal-btn') as HTMLButtonElement;
        const errorMsg = overlay.querySelector('#qty-error');
        const priceDisplay = overlay.querySelector('#total-price');

        // Variant Selection
        const variantBtns = overlay.querySelectorAll('.variant-btn');
        variantBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                variantBtns.forEach(b => b.classList.remove('border-blue-500', 'bg-blue-50', 'text-blue-600'));
                variantBtns.forEach(b => b.classList.add('border-slate-200', 'text-slate-500'));

                const target = e.currentTarget as HTMLElement;
                target.classList.remove('border-slate-200', 'text-slate-500');
                target.classList.add('border-blue-500', 'bg-blue-50', 'text-blue-600');
                selectedVariant = target.dataset.variant;
            });
        });

        // Prescription Logic
        if (isRx) {
            const demoBtn = overlay.querySelector('#upload-demo-btn');
            const fileBtn = overlay.querySelector('#trigger-upload-btn');
            const fileInput = overlay.querySelector('#rx-file-input') as HTMLInputElement;
            const statusBadge = overlay.querySelector('#upload-status');
            const btnContainer = overlay.querySelector('#rx-buttons-container');

            const handleSuccess = (base64: string) => {
                uploadedPrescription = base64;
                statusBadge?.classList.remove('hidden');
                btnContainer?.classList.add('hidden'); // Hide buttons after upload to clean UI

                // Enable Add Button
                addBtn.disabled = false;
                addBtn.className = 'w-full bg-slate-900 hover:bg-blue-600 shadow-blue-500/20 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-xl flex items-center justify-center gap-2 transform active:scale-95 duration-200';
                addBtn.innerHTML = `${Icons.Plus || '+'} Add to Cart - ₹<span id="total-price">${(med.price * quantity).toFixed(2)}</span>`;
            };

            demoBtn?.addEventListener('click', () => {
                // Simulate delay
                demoBtn.textContent = 'Uploading...';
                setTimeout(() => {
                    handleSuccess('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');
                }, 800);
            });

            fileBtn?.addEventListener('click', () => fileInput.click());

            fileInput?.addEventListener('change', () => {
                if (fileInput.files && fileInput.files[0]) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        handleSuccess(e.target?.result as string);
                    };
                    reader.readAsDataURL(fileInput.files[0]);
                }
            });
        }

        // Close Logic
        const close = () => { if (document.body.contains(overlay)) document.body.removeChild(overlay); };
        closeBtn?.addEventListener('click', close);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

        const updateUI = () => {
            if (qtyDisplay) qtyDisplay.textContent = quantity.toString();
            if (priceDisplay) priceDisplay.textContent = (med.price * quantity).toFixed(2);
        };

        plusBtn?.addEventListener('click', () => { quantity++; updateUI(); });
        minusBtn?.addEventListener('click', () => { if (quantity > 1) { quantity--; updateUI(); } });

        addBtn?.addEventListener('click', () => {
            if (med.stock && quantity > med.stock) {
                alert('Not enough stock available');
                return;
            }
            // Strict check
            if (med.prescriptionRequired && !uploadedPrescription) {
                alert('Please upload a prescription first.');
                return;
            }

            store.addToCart(med, quantity, selectedVariant || undefined, uploadedPrescription || undefined);

            // Show Success Toast
            const toast = document.createElement('div');
            toast.className = 'fixed bottom-24 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl z-50 flex items-center gap-3 animate-[slideUp_0.3s_ease-out]';
            toast.innerHTML = `<span class="text-xl">✓</span> <span>Added <b>${quantity} x ${med.name}</b> to cart</span>`;
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 2500);

            close();
        });
    }

    private executeAddToCart(med: any, quantity: number, variant: any) {
        let cartItem = store.cart.find(item => item.id === med.id);
        if (cartItem) {
            store.updateCartQuantity(med.id, quantity);
        } else {
            store.addToCart({ ...med, variants: undefined });
            const newCartItem = store.cart.find(item => item.id === med.id);
            if (newCartItem) {
                if (variant) newCartItem.variant = variant;
                if (quantity > 1) {
                    newCartItem.quantity = quantity;
                    store.notify();
                }
            }
        }
    }

    private showAddressModal(callback?: () => void) {
        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]';

        overlay.innerHTML = `
            <div class="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6 transform scale-[1.02] transition-all">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="font-bold text-slate-900 text-lg">Add New Address</h3>
                    <button id="close-addr-modal" class="text-slate-400 hover:text-slate-600 transition-colors bg-slate-50 p-2 rounded-full hover:bg-slate-100">
                        ${Icons.X || '✕'}
                    </button>
                </div>

                <form id="new-address-form" class="space-y-4">
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1 uppercase">Label</label>
                            <select id="addr-label" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:border-blue-500">
                                <option value="Home">Home</option>
                                <option value="Work">Work</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1 uppercase">Zip Code</label>
                            <input type="text" id="addr-zip" required pattern="[0-9]{6}" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-blue-500" placeholder="560001">
                        </div>
                    </div>

                    <div>
                        <label class="block text-xs font-bold text-slate-500 mb-1 uppercase">Flat / House No.</label>
                        <input type="text" id="addr-street1" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-blue-500" placeholder="Apt 4B, Green Heights">
                    </div>

                    <div>
                        <label class="block text-xs font-bold text-slate-500 mb-1 uppercase">Street / Area</label>
                        <input type="text" id="addr-street2" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-blue-500" placeholder="12th Main, Indiranagar">
                    </div>

                    <div>
                        <label class="block text-xs font-bold text-slate-500 mb-1 uppercase">City</label>
                        <input type="text" id="addr-city" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-blue-500" value="Bengaluru">
                    </div>

                    <button type="submit" class="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-600 shadow-xl shadow-blue-500/10 transition-all mt-4">
                        Save Address
                    </button>
                </form>
            </div>
        `;
        document.body.appendChild(overlay);

        const close = () => { if (document.body.contains(overlay)) document.body.removeChild(overlay); };
        overlay.querySelector('#close-addr-modal')?.addEventListener('click', close);

        const form = overlay.querySelector('#new-address-form') as HTMLFormElement;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const label = (document.getElementById('addr-label') as HTMLSelectElement).value;
            const zip = (document.getElementById('addr-zip') as HTMLInputElement).value;
            const street1 = (document.getElementById('addr-street1') as HTMLInputElement).value;
            const street2 = (document.getElementById('addr-street2') as HTMLInputElement).value;
            const city = (document.getElementById('addr-city') as HTMLInputElement).value;

            store.addAddress({
                id: Date.now().toString(),
                label,
                street: `${street1}, ${street2}`,
                city,
                zip,
                isDefault: store.user.addresses.length === 0
            });

            close();
            if (callback) callback();
        });
    }

    private showCheckoutModal() {
        // Validation: Blocking if Rx missing (Double check)
        const missingRx = store.cart.some(item => {
            const med = store.medicines.find(m => m.id === item.id);
            return med?.prescriptionRequired && !item.prescriptionImage;
        });

        if (missingRx) {
            alert("Please upload prescriptions for required items before checkout.");
            return;
        }

        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]';

        let selectedAddressId = store.getDefaultAddress()?.id || ((store.user.addresses || []).length > 0 ? store.user.addresses[0].id : null);
        let selectedPaymentMode: 'COD' | 'UPI' | 'CARD' = 'COD';

        const renderContent = () => {
            const total = store.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

            // Generate Address List Logic
            const addresses = store.user.addresses || [];
            const addressListHtml = addresses.map(addr => `
                <div class="address-option flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${selectedAddressId === addr.id ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-slate-200'}" data-id="${addr.id}">
                    <div class="w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${selectedAddressId === addr.id ? 'border-blue-500' : 'border-slate-300'}">
                        ${selectedAddressId === addr.id ? '<div class="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>' : ''}
                    </div>
                    <div class="flex-1">
                        <div class="flex items-center gap-2 mb-0.5">
                            <span class="font-bold text-slate-900 text-sm">${addr.label}</span>
                            ${addr.isDefault ? '<span class="text-[10px] bg-slate-200 text-slate-600 px-1.5 rounded-md font-bold">Default</span>' : ''}
                        </div>
                        <p class="text-xs text-slate-500 leading-snug">${addr.street}, ${addr.city} - ${addr.zip}</p>
                    </div>
                </div>
            `).join('');

            return `
            <div class="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto flex flex-col">
                <div class="bg-slate-900 p-6 text-white flex justify-between items-center sticky top-0 z-10">
                    <h3 class="font-bold text-lg">Checkout</h3>
                    <button id="close-checkout-modal" class="text-white/60 hover:text-white transition-colors">
                        ${Icons.X || '✕'}
                    </button>
                </div>

                <div class="p-6 space-y-6 overflow-y-auto">
                    <!-- Address Section -->
                    <div>
                        <div class="flex justify-between items-center mb-3">
                            <h4 class="font-bold text-slate-900 text-sm uppercase tracking-wider">Delivery Address</h4>
                            <button id="add-new-address-btn" class="text-xs font-bold text-blue-600 hover:bg-blue-50 px-2 py-1 rounded-lg transition-colors">
                                + Add New
                            </button>
                        </div>
                        <div class="space-y-2" id="address-list-container">
                            ${store.user.addresses.length > 0 ? addressListHtml : '<p class="text-xs text-red-500 font-bold bg-red-50 p-3 rounded-xl border border-red-100">No address found. Please add one.</p>'}
                        </div>
                    </div>

                    <!-- Payment Section -->
                <div>
                    <h4 class="font-bold text-slate-900 text-sm uppercase tracking-wider mb-2">Payment Method</h4>
                    <p class="text-xs text-amber-600 font-bold mb-3 bg-amber-50 p-2.5 rounded-lg border border-amber-100 flex items-center gap-2">
                        <span>⚠️</span> This website only allows Cash on Delivery.
                    </p>
                    <div class="space-y-2">
                             <button class="payment-option w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${selectedPaymentMode === 'COD' ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-slate-200'}" data-mode="COD">
                                <div class="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm text-lg">💵</div>
                                <span class="font-bold text-slate-700 flex-1 text-left">Cash on Delivery</span>
                                ${selectedPaymentMode === 'COD' ? '<div class="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">✓</div>' : ''}
                            </button>
                        </div>
                    </div>

                    <!-- Summary -->
                     <div class="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                        <div class="flex justify-between text-sm">
                            <span class="text-slate-500">Item Total</span>
                            <span class="font-bold text-slate-900">₹${total.toFixed(2)}</span>
                        </div>
                         <div class="flex justify-between text-sm">
                            <span class="text-slate-500">Delivery Fee</span>
                            <span class="font-bold text-green-600">Free</span>
                        </div>
                        <div class="border-t border-slate-200 pt-2 flex justify-between items-center mt-2">
                            <span class="font-bold text-slate-900">Total to Pay</span>
                            <span class="font-bold text-slate-900 text-xl">₹${total.toFixed(2)}</span>
                        </div>
                    </div>

                    <button id="place-order-final-btn" class="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-600 shadow-xl shadow-green-600/20 transition-all flex items-center justify-center gap-2 transform active:scale-95 duration-200">
                        Place Order <span class="text-white/40">|</span> ₹${total.toFixed(2)}
                    </button>
                </div>
            </div>`;
        };

        const updateView = () => {
            overlay.innerHTML = renderContent();

            // Re-attach listeners after re-render
            const closeBtn = overlay.querySelector('#close-checkout-modal');
            closeBtn?.addEventListener('click', () => document.body.removeChild(overlay));

            const addAddrBtn = overlay.querySelector('#add-new-address-btn');
            addAddrBtn?.addEventListener('click', () => {
                this.showAddressModal(() => {
                    // Refresh checkout view after address add
                    selectedAddressId = store.getDefaultAddress()?.id || (store.user.addresses.length > 0 ? store.user.addresses[0].id : null);
                    updateView();
                });
            });

            // Address Selection
            overlay.querySelectorAll('.address-option').forEach(opt => {
                opt.addEventListener('click', (e) => {
                    selectedAddressId = (e.currentTarget as HTMLElement).dataset.id || null;
                    updateView();
                });
            });

            // Payment Selection
            overlay.querySelectorAll('.payment-option').forEach(opt => {
                opt.addEventListener('click', (e) => {
                    selectedPaymentMode = (e.currentTarget as HTMLElement).dataset.mode as any;
                    updateView();
                });
            });

            // Place Order Action
            const placeBtn = overlay.querySelector('#place-order-final-btn');
            placeBtn?.addEventListener('click', async () => {
                if (!selectedAddressId) {
                    alert('Please select a delivery address');
                    return;
                }

                // Simulate Payment Processing if Online
                if (selectedPaymentMode !== 'COD') {
                    const btn = placeBtn as HTMLButtonElement;
                    btn.disabled = true;
                    btn.innerHTML = `<span class="animate-spin">↻</span> Processing Payment...`;
                    btn.classList.add('opacity-75', 'cursor-not-allowed', 'bg-blue-600');

                    await new Promise(resolve => setTimeout(resolve, 2000));

                    btn.innerHTML = `${Icons.Check} Payment Successful!`;
                    btn.classList.remove('bg-blue-600');
                    btn.classList.add('bg-green-500');
                    await new Promise(resolve => setTimeout(resolve, 800));
                }

                // Place Order Logic
                const address = store.user.addresses.find(a => a.id === selectedAddressId);
                store.placeOrder(selectedPaymentMode, address);

                document.body.removeChild(overlay);
                this.showDriverSearchModal();
            });
        };

        updateView();
        document.body.appendChild(overlay);
    }


    private showDriverSearchModal() {
        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]';

        // Mock Tip amount
        let selectedTip = 0;

        overlay.innerHTML = `
            <div class="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl relative">
                <!-- Map Background (Static or simple simulation) -->
                <div class="h-40 bg-slate-200 relative overflow-hidden">
                   <div class="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/light-v10/static/pin-s-l+000000(77.6,12.9)/77.6,12.9,13,0,0/400x200?access_token=Pk.eyJ1IjoiZGVtb21hcCIsImEiOiJja2swaW0yY28wN2owM2J0Z2J3cnJ5azJpIn0.VqtCj2e3x3y4z5A6B7C8D9')] bg-cover bg-center opacity-50"></div>
                   <div class="absolute inset-0 bg-gradient-to-b from-transparent to-white"></div>
                   
                   <!-- Pulse Animation -->
                   <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                        <div class="w-24 h-24 bg-blue-500/20 rounded-full animate-ping"></div>
                        <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg"></div>
                   </div>
                </div>

                <div class="p-6 text-center -mt-10 relative z-10">
                    <h3 class="text-xl font-bold text-slate-900 mb-1">Finding nearby drivers...</h3>
                    <p class="text-slate-500 text-sm mb-6">Connecting you with the nearest MedGuardian partner.</p>

                    <!-- Progress Bar -->
                    <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-8">
                        <div class="h-full bg-blue-600 animate-[loading_2s_ease-in-out_infinite] w-2/3 rounded-full"></div>
                    </div>

                    <!-- Tip Selection -->
                    <div class="text-left mb-6">
                        <label class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Add a Tip for Driver</label>
                        <div class="flex gap-2">
                             <button class="tip-btn flex-1 py-2 border border-slate-200 rounded-xl font-bold text-sm text-slate-600 hover:border-blue-500 hover:text-blue-600 transition-colors" data-amount="20">₹20</button>
                             <button class="tip-btn flex-1 py-2 border border-slate-200 rounded-xl font-bold text-sm text-slate-600 hover:border-blue-500 hover:text-blue-600 transition-colors" data-amount="30">₹30</button>
                             <button class="tip-btn flex-1 py-2 border border-slate-200 rounded-xl font-bold text-sm text-slate-600 hover:border-blue-500 hover:text-blue-600 transition-colors" data-amount="50">₹50</button>
                        </div>
                    </div>

                    <button class="text-slate-400 text-sm font-medium hover:text-red-500 transition-colors" id="cancel-search">
                        Cancel Search
                    </button>
                </div>
            </div>
            <style>
                @keyframes loading {
                    0% { transform: translateX(-100%); }
                    50% { transform: translateX(0%); }
                    100% { transform: translateX(100%); }
                }
            </style>
        `;
        document.body.appendChild(overlay);

        const tipBtns = overlay.querySelectorAll('.tip-btn');
        tipBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                tipBtns.forEach(b => b.classList.remove('bg-blue-50', 'border-blue-500', 'text-blue-600'));
                const el = e.currentTarget as HTMLElement;
                el.classList.add('bg-blue-50', 'border-blue-500', 'text-blue-600');
                selectedTip = parseInt(el.dataset.amount || '0');
            });
        });

        const cancelBtn = overlay.querySelector('#cancel-search');
        cancelBtn?.addEventListener('click', () => {
            document.body.removeChild(overlay);
        });

        // Simulate Search Delay
        setTimeout(() => {
            if (!store.activeOrder) {
                alert('No active order found!');
                document.body.removeChild(overlay);
                return;
            }

            // Update Tip
            if (selectedTip > 0) {
                store.activeOrder.tip = selectedTip;
                store.activeOrder.total += selectedTip;
            }

            const driverName = store.activeOrder.driver?.name || 'Driver';

            // 2. Show Success with Real Name
            const container = overlay.querySelector('.bg-white') as HTMLElement;
            if (container) {
                container.innerHTML = `
                    <div class="p-8 text-center">
                        <div class="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-[scaleIn_0.3s_ease-out]">
                            ${Icons.User.replace('width="20"', 'width="40"').replace('height="20"', 'height="40"')}
                        </div>
                        <h3 class="text-xl font-bold text-slate-900 mb-2">Driver Found!</h3>
                        <p class="text-slate-500 mb-0"><span class="font-bold text-slate-800">${driverName}</span> is on the way.</p>
                    </div>
                `;
            }

            // 3. Redirect after showing success message
            setTimeout(() => {
                if (store.activeOrder) store.activeOrder.status = 'driver_assigned';
                document.body.removeChild(overlay);
                window.location.hash = Route.TRACK;
                // Start Driver Simulation
                startSimulation(store);
            }, 2000);

        }, 3000);
    }

    private showOrderDetailsV2(order: any) {
        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]';

        const driver = order.driver || { name: 'Unknown Driver', phone: '', vehicle: 'Standard Delivery', image: '' };

        overlay.innerHTML = `
            <div class="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl scale-[1.02] transform transition-all">
                <div class="bg-slate-900 p-6 text-white flex justify-between items-center">
                    <div>
                        <h3 class="font-bold text-lg">Order #${order.id.slice(-6)}</h3>
                        <p class="text-xs text-slate-400 opacity-80">${new Date(order.timestamp).toLocaleString()}</p>
                    </div>
                    <button id="close-history-modal" class="text-white/60 hover:text-white transition-colors p-2 -mr-2">
                        ${Icons.X || '✕'}
                    </button>
                </div>
                
                <div class="p-6">
                    <div class="flex items-center gap-4 mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <div class="w-16 h-16 bg-white rounded-full border-2 border-slate-200 p-0.5 flex-shrink-0 relative overflow-hidden">
                            <img src="${driver.image || 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop'}" class="w-full h-full rounded-full object-cover">
                        </div>
                        <div class="flex-1 min-w-0">
                            <h3 class="font-bold text-slate-900 text-base truncate">${driver.name}</h3>
                            <p class="text-xs text-slate-500 mb-0.5">${driver.vehicle}</p>
                            <p class="text-xs text-slate-600 font-mono font-bold">${driver.phone}</p>
                            <div class="flex items-center gap-1 mt-1">
                                <span class="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full">4.8 ★</span>
                            </div>
                        </div>
                        <a href="tel:${driver.phone}" class="w-10 h-10 bg-green-50 text-green-600 rounded-full flex items-center justify-center hover:bg-green-100 transition-colors shadow-sm border border-green-100">
                             ${Icons.Phone}
                        </a>
                    </div>

                    <div class="space-y-3 mb-6">
                         <div class="flex justify-between items-center text-sm border-b border-slate-50 pb-3">
                            <span class="text-slate-500 font-medium">Status</span>
                            <span class="font-bold capitalize ${order.status === 'delivered' ? 'text-green-600' : 'text-blue-600'}">${order.status.replace('_', ' ')}</span>
                        </div>
                        <div class="flex justify-between items-center text-sm border-b border-slate-50 pb-3">
                            <span class="text-slate-500 font-medium">Items</span>
                            <span class="font-bold text-slate-900">${order.items.length} Items</span>
                        </div>
                         <div class="flex justify-between items-center text-sm border-b border-slate-50 pb-3">
                            <span class="text-slate-500 font-medium">Total Amount</span>
                            <span class="font-bold text-slate-900 text-lg">₹${order.total.toFixed(2)}</span>
                        </div>
                    </div>

                    <button class="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors" id="close-modal-btn">
                        Close
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        // Robust Close Logic
        overlay.onclick = (e) => {
            const target = e.target as HTMLElement;
            if (target === overlay || target.closest('#close-modal-btn') || target.closest('#close-history-modal')) {
                document.body.removeChild(overlay);
            }
        };
    }


    private showOrderDetailsV3(order: any) {
        // Cleanup: Remove any existing modals to prevent stacking
        document.querySelectorAll('.fixed.inset-0.z-50').forEach(el => el.remove());

        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]';

        const driver = order.driver || { name: 'Unknown Driver', phone: '', vehicle: 'Standard Delivery', image: '' };

        overlay.innerHTML = `
            <div class="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl scale-[1.02] transform transition-all">
                <div class="bg-slate-900 p-6 text-white flex justify-between items-center">
                    <div>
                        <h3 class="font-bold text-lg">Order #${order.id.slice(-6)}</h3>
                        <p class="text-xs text-slate-400 opacity-80">${new Date(order.timestamp).toLocaleString()}</p>
                    </div>
                    <button id="close-history-modal" class="text-white/60 hover:text-white transition-colors p-2 -mr-2 cursor-pointer z-50">
                        ${Icons.X || '✕'}
                    </button>
                </div>
                
                <div class="p-6">
                    <div class="flex items-center gap-4 mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <div class="w-16 h-16 bg-white rounded-full border-2 border-slate-200 p-0.5 flex-shrink-0 relative overflow-hidden">
                            <img src="${driver.image || 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop'}" class="w-full h-full rounded-full object-cover">
                        </div>
                        <div class="flex-1 min-w-0">
                            <h3 class="font-bold text-slate-900 text-base truncate">${driver.name}</h3>
                            <p class="text-xs text-slate-500 mb-0.5">${driver.vehicle}</p>
                            <p class="text-xs text-slate-600 font-mono font-bold">${driver.phone}</p>
                            <div class="flex items-center gap-1 mt-1">
                                <span class="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full">4.8 ★</span>
                            </div>
                        </div>
                        <a href="tel:${driver.phone}" class="w-10 h-10 bg-green-50 text-green-600 rounded-full flex items-center justify-center hover:bg-green-100 transition-colors shadow-sm border border-green-100">
                             ${Icons.Phone}
                        </a>
                    </div>

                    <div class="space-y-3 mb-6">
                         <div class="flex justify-between items-center text-sm border-b border-slate-50 pb-3">
                            <span class="text-slate-500 font-medium">Status</span>
                            <span class="font-bold capitalize ${order.status === 'delivered' ? 'text-green-600' : 'text-blue-600'}">${order.status.replace('_', ' ')}</span>
                        </div>
                        <div class="flex justify-between items-center text-sm border-b border-slate-50 pb-3">
                            <span class="text-slate-500 font-medium">Items</span>
                            <span class="font-bold text-slate-900">${order.items.length} Items</span>
                        </div>
                         <div class="flex justify-between items-center text-sm border-b border-slate-50 pb-3">
                            <span class="text-slate-500 font-medium">Total Amount</span>
                            <span class="font-bold text-slate-900 text-lg">₹${order.total.toFixed(2)}</span>
                        </div>
                    </div>

                    <button class="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors cursor-pointer z-50" id="close-modal-btn">
                        Close
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        // Robust Close Logic
        const close = () => {
            try {
                if (document.body.contains(overlay)) {
                    document.body.removeChild(overlay);
                }
            } catch (e) { }
        };

        const xBtn = overlay.querySelector('#close-history-modal') as HTMLElement;
        const bottomBtn = overlay.querySelector('#close-modal-btn') as HTMLElement;

        if (xBtn) {
            xBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                close();
            };
        }

        if (bottomBtn) {
            bottomBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                close();
            };
        }

        overlay.onclick = (e) => {
            if (e.target === overlay) {
                close();
            }
        };
    }

    private showSettingsModal() {
        // Cleanup existing
        document.querySelectorAll('.fixed.inset-0.z-50').forEach(el => el.remove());

        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]';

        const isDebug = (window as any).debugMode || false;

        overlay.innerHTML = `
            <div class="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6 transform scale-[1.02] transition-all">
                <div class="flex justify-between items-center mb-6">
                    <div class="flex items-center gap-3">
                        <div class="p-2 bg-slate-100 rounded-xl text-slate-600">
                            ${Icons.Settings}
                        </div>
                        <h3 class="font-bold text-slate-900 text-lg">Settings</h3>
                    </div>
                    <button id="close-settings-modal" class="text-slate-400 hover:text-slate-600 transition-colors bg-slate-50 p-2 rounded-full hover:bg-slate-100">
                        ${Icons.X || '✕'}
                    </button>
                </div>

                <div class="space-y-6">
                    <!-- Data Management -->
                    <div>
                        <h4 class="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-3 ml-1">Data Management</h4>
                        <div class="space-y-2">
                            <button id="clear-history-btn" class="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-600 rounded-2xl transition-all group border border-slate-100 hover:border-rose-100">
                                <div class="flex items-center gap-3">
                                    <div class="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-400 group-hover:text-rose-500 shadow-sm transition-colors">
                                        ${Icons.Box}
                                    </div>
                                    <span class="font-bold text-sm">Clear Order History</span>
                                </div>
                                <span class="text-[10px] font-bold bg-white px-2 py-1 rounded-md border border-slate-200 group-hover:border-rose-200 shadow-sm text-slate-400 group-hover:text-rose-500 uppercase tracking-wider">Reset</span>
                            </button>
                            <button id="clear-logs-btn" class="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-orange-50 text-slate-700 hover:text-orange-600 rounded-2xl transition-all group border border-slate-100 hover:border-orange-100">
                                <div class="flex items-center gap-3">
                                    <div class="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-400 group-hover:text-orange-500 shadow-sm transition-colors">
                                        ${Icons.User}
                                    </div>
                                    <span class="font-bold text-sm">Clear Login Logs</span>
                                </div>
                                <span class="text-[10px] font-bold bg-white px-2 py-1 rounded-md border border-slate-200 group-hover:border-orange-200 shadow-sm text-slate-400 group-hover:text-orange-500 uppercase tracking-wider">Reset</span>
                            </button>
                        </div>
                    </div>

                    <!-- Developer Options -->
                    <div>
                        <h4 class="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-3 ml-1">Developer Options</h4>
                        <div class="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <div class="flex items-center gap-3">
                                <div class="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shadow-sm">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
                                </div>
                                <div>
                                    <p class="font-bold text-slate-900 text-sm">Debug Mode</p>
                                    <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Unlock Dev Tools</p>
                                </div>
                            </div>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" id="debug-mode-toggle" class="sr-only peer" ${isDebug ? 'checked' : ''}>
                                <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 shadow-inner"></div>
                            </label>
                        </div>
                    </div>
                </div>
                
                <div class="mt-8 text-center border-t border-slate-50 pt-4">
                    <p class="text-[10px] font-bold text-slate-300 uppercase tracking-widest">MedGuardian v1.0.0 (Dev Build)</p>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        // Actions
        const close = () => {
            if (document.body.contains(overlay)) document.body.removeChild(overlay);
        }

        overlay.querySelector('#close-settings-modal')?.addEventListener('click', close);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) close();
        });

        overlay.querySelector('#clear-history-btn')?.addEventListener('click', () => {
            if (confirm('Clear all order history? This cannot be undone.')) {
                store.clearHistory();
                alert('Order history cleared.');
            }
        });

        overlay.querySelector('#clear-logs-btn')?.addEventListener('click', () => {
            store.clearLogs();
            alert('Login logs cleared.');
        });

        const debugToggle = overlay.querySelector('#debug-mode-toggle') as HTMLInputElement;
        debugToggle?.addEventListener('change', () => {
            (window as any).debugMode = debugToggle.checked;
            // Force re-render of tracking map dev button if on track page
            if (this.currentRoute === Route.TRACK) {
                const btn = document.getElementById('dev-complete-btn');
                if (btn) {
                    if (debugToggle.checked) btn.classList.remove('hidden');
                    else btn.classList.add('hidden');
                }
            }
        });
    }
}



