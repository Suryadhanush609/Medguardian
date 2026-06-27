import { Icons } from '../icons';
import { Route } from '../../types';

export function renderRegister(): string {
    return `
    <div class="min-h-screen flex flex-col items-center justify-center bg-white relative overflow-hidden py-10 fade-in">
        <div class="blob-glow bottom-0 right-0 translate-x-1/2 translate-y-1/2"></div>
        
        <div class="relative z-10 w-full max-w-lg p-8 bg-white rounded-3xl border border-slate-100 shadow-2xl shadow-slate-200/50">
            <div class="text-center mb-8">
                <div class="inline-flex p-3 bg-blue-50 rounded-xl mb-4 text-blue-600">
                    ${Icons.Logo || Icons.User /* Fallback if Logo not in icons object */}
                </div>
                <h2 class="text-2xl font-bold text-slate-900 mb-2">Create Account</h2>
                <p class="text-slate-500 text-sm">Join MedGuardian for premium healthcare access</p>
            </div>

            <form id="register-form" class="space-y-5">
                <!-- Personal Details -->
                <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">Personal Details</h3>
                
                <div class="space-y-4">
                    <!-- Name -->
                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1 ml-1">Full Name</label>
                        <input type="text" id="reg-name" required 
                            class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-slate-900" 
                            placeholder="e.g. Surya Kumar" />
                    </div>

                    <!-- Phone & OTP -->
                    <div class="grid grid-cols-1 gap-4">
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1 ml-1">Phone Number</label>
                            <div class="relative flex items-center">
                                <span class="absolute left-4 text-slate-500 font-bold">+91</span>
                                <input type="tel" id="reg-phone" required maxlength="10"
                                    class="w-full pl-14 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-slate-900" 
                                    placeholder="98765 43210" />
                            </div>
                            <p id="reg-phone-error" class="hidden text-xs text-red-500 font-bold mt-1 ml-1"></p>
                        </div>
                        
                        <!-- Email (Optional) -->
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1 ml-1">Email Address (Optional)</label>
                            <input type="email" id="reg-email"
                                class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-slate-900" 
                                placeholder="e.g. surya@example.com" />
                        </div>
                    </div>
                    <!-- OTP Verification removed for simplified flow -->

                    <!-- Password Section Removed -->
                    
                    <!-- Delivery Address -->
                <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2 pt-4">Delivery Address</h3>
                
                <div class="space-y-4">
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1 ml-1">House / Flat No.</label>
                            <input type="text" id="addr-house" required
                                class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-slate-900" 
                                placeholder="e.g. A-42" />
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1 ml-1">Door / Plot No.</label>
                            <input type="text" id="addr-door" required
                                class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-slate-900" 
                                placeholder="e.g. 12" />
                        </div>
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1 ml-1">Street Name</label>
                        <input type="text" id="addr-street" required
                            class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-slate-900" 
                            placeholder="e.g. MG Road, Indiranagar" />
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1 ml-1">Landmark (Optional)</label>
                        <input type="text" id="addr-landmark" 
                            class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-slate-900" 
                            placeholder="e.g. Near Apollo Hospital" />
                    </div>
                </div>

                <!-- Confirmation -->
                <div class="pt-4">
                    <label class="flex items-start gap-4 p-4 bg-blue-50 rounded-2xl cursor-pointer hover:bg-blue-100 transition-colors">
                        <input type="checkbox" id="confirm-check" class="mt-1 w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-gray-300" />
                        <span class="text-xs text-slate-700 font-medium leading-relaxed">
                            I confirm that all the above information is correct and I allow MedGuardian to verify my details.
                        </span>
                    </label>
                     <p id="confirm-error" class="hidden text-xs text-red-500 font-bold mt-2 ml-1 text-center">Please confirm the details to proceed.</p>
                </div>

                <button type="submit" class="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transform hover:scale-[1.02] transition-all shadow-lg shadow-blue-500/20 mt-2">
                    Review and Create Account
                </button>
            </form>

            <div class="mt-6 text-center">
                <a href="#${Route.LOGIN}" class="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
                    Already have an account? <span class="text-blue-600 font-bold">Log in</span>
                </a>
            </div>
        </div>
    </div>
    `;
}