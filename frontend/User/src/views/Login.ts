import { Icons } from '../icons';
import { Route } from '../../types';

export function renderLogin(): string {
    return `
    <div class="min-h-screen flex flex-col items-center justify-center bg-white relative overflow-hidden">
        <div class="blob-glow top-0 left-0 -translate-x-1/2 -translate-y-1/2"></div>
        
        <div class="relative z-10 w-full max-w-md p-8 bg-white rounded-3xl border border-slate-100 shadow-2xl shadow-slate-200/50">
            <div class="text-center mb-10">
                <div class="inline-flex p-4 bg-blue-600 rounded-2xl mb-6 shadow-lg shadow-blue-500/30 text-white">
                    ${Icons.Logo.replace('class="text-blue-600"', 'class="text-white"')}
                </div>
                <h2 class="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h2>
                <p class="text-slate-500">Sign in to access your medical dashboard</p>
            </div>

            <form id="login-form" class="space-y-6">
                <!-- Phone Section -->
                <div id="phone-section" class="space-y-6">
                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-slate-700 ml-1">Phone Number</label>
                        <div class="relative flex items-center">
                            <span class="absolute left-4 text-slate-500 font-bold">+91</span>
                            <input type="tel" id="phone" value="" maxlength="10"
                                class="w-full pl-14 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-slate-900" 
                                placeholder="98765 43210" />
                        </div>
                        <p id="phone-error" class="hidden text-xs text-red-500 font-bold mt-1 ml-1"></p>
                    </div>

                    <button type="button" id="send-otp-btn" class="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-slate-800 transform hover:scale-[1.02] transition-all shadow-xl shadow-slate-900/10">
                        Send OTP
                    </button>
                </div>

                <!-- OTP Section (Hidden Initially) -->
                <div id="otp-section" class="hidden space-y-6 fade-in">
                    <div class="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
                        <div class="bg-white p-2 rounded-lg text-blue-600 shadow-sm">
                            ${Icons.Lock}
                        </div>
                        <div>
                            <p class="text-sm text-slate-600 font-medium">OTP Sent to <span id="display-phone" class="font-bold text-slate-900"></span></p>
                            <button type="button" id="change-number-btn" class="text-xs text-blue-600 font-bold hover:underline mt-1">Change Number</button>
                        </div>
                    </div>

                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-slate-700 ml-1">Enter One-Time Password</label>
                        <div class="relative">
                            <input type="text" id="otp" maxlength="4"
                                class="w-full pl-4 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-slate-900 tracking-[0.5em] text-center text-2xl" 
                                placeholder="••••" />
                        </div>
                    </div>

                    <div id="login-error" class="hidden p-3 bg-red-50 text-red-600 text-sm rounded-lg text-center font-medium">
                        Invalid OTP. Please try again.
                    </div>

                    <button type="submit" class="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-slate-800 transform hover:scale-[1.02] transition-all shadow-xl shadow-slate-900/10">
                        Verify & Login
                    </button>
                </div>
            </form>
            
            <div class="mt-8 pt-6 border-t border-slate-100">
                <p class="text-center text-slate-500 mb-4 text-sm font-medium">First time using MedGuardian?</p>
                <a href="#${Route.REGISTER}" class="block w-full text-center py-4 rounded-xl border-2 border-slate-100 text-slate-700 font-bold hover:border-blue-600 hover:text-blue-600 transition-all">
                    Register Now
                </a>
            </div>

            <div class="mt-8 text-center text-sm text-slate-400">
                By continuing, you agree to MedGuardian's <br>Terms of Service & Privacy Policy.
            </div>
        </div>
    </div>
    `;
}