import { Icons } from '../icons';
import { Route } from '../../types';

export function renderHome(): string {
    return `
    <section class="relative w-full overflow-hidden pt-12 pb-24 px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-80px)] flex items-center">
        <!-- Background Blob -->
        <div class="blob-glow top-0 right-0 translate-x-1/3 -translate-y-1/4"></div>

        <div class="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
            <!-- Left Content -->
            <div class="space-y-8 fade-in">
                <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold tracking-wider uppercase shadow-sm">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    Trusted Medical Infrastructure
                </div>

                <h1 class="text-6xl md:text-7xl font-bold leading-[1.1] tracking-tight text-slate-900">
                    <span class="block slide-up delay-100">Medical</span>
                    <span class="block text-blue-800 slide-up delay-200">Intelligence</span>
                    <span class="block slide-up delay-300">Reimagined.</span>
                </h1>

                <div class="space-y-2 text-lg md:text-xl text-slate-500 max-w-lg slide-up delay-300">
                    <p>Instant access to essential medicines, nearby pharmacies, and AI doctor support.</p>
                    <p class="font-semibold text-slate-900">Secure. Fast. 24×7.</p>
                </div>

                <div class="flex items-center gap-4 pt-4 slide-up delay-300">
                    <a href="#${Route.SEARCH}" class="inline-flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-semibold hover:bg-slate-800 hover:scale-105 transition-all shadow-xl shadow-slate-900/20">
                        Order Medicine ${Icons.ArrowRight}
                    </a>
                    <a href="#${Route.DR_AI}" class="inline-flex items-center gap-2 bg-white text-slate-700 border border-slate-200 px-8 py-4 rounded-2xl font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all">
                        Talk to Dr. AI
                    </a>
                </div>
            </div>

            <!-- Right Visual (Abstract Representation) -->
            <div class="relative hidden lg:block h-[600px] w-full fade-in delay-200">
                 <!-- Decorative elements mocking the UI in the screenshot abstractly -->
                 <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-tr from-blue-100 to-indigo-50 rounded-full blur-3xl opacity-50"></div>
                 
                 <!-- Decorative elements mocking the UI in the screenshot abstractly -->
                 <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-tr from-blue-100 to-indigo-50 rounded-full blur-3xl opacity-50"></div>
                 
                 <!-- Clean Abstract Visual (No hardcoded data) -->
                 <div class="absolute inset-0 flex items-center justify-center opacity-30">
                    <svg width="400" height="400" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="0.5">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                    </svg>
                 </div>
            </div>
        </div>
    </section>
    `;
}
