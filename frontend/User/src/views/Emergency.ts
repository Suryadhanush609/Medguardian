import { Icons } from '../icons';

export function renderEmergency(): string {
    return `
    <div class="min-h-[calc(100vh-80px)] bg-red-50 p-6 flex flex-col items-center justify-center text-center fade-in">
        <div class="max-w-md w-full bg-white p-8 rounded-3xl shadow-2xl shadow-red-500/10 border-2 border-red-100">
            <div class="h-20 w-20 bg-red-100 rounded-full flex items-center justify-center text-red-600 mx-auto mb-6 animate-pulse">
                ${Icons.Alert.replace('width="20"', 'width="40"').replace('height="20"', 'height="40"')}
            </div>
            
            <h1 class="text-3xl font-bold text-slate-900 mb-2">Medical Emergency?</h1>
            <p class="text-slate-500 mb-8">Press the button below to instantly connect with the nearest emergency response team.</p>
            
            <button id="sos-btn" class="w-full bg-red-600 text-white py-6 rounded-2xl font-bold text-2xl shadow-xl shadow-red-600/30 hover:bg-red-700 hover:scale-105 transition-all mb-6 flex items-center justify-center gap-3">
                ${Icons.Phone} SOS CALL
            </button>

            <div class="grid grid-cols-2 gap-4 text-left">
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div class="text-xs font-bold text-slate-400 uppercase mb-1">Nearest Hospital</div>
                    <div class="font-bold text-slate-900">City General</div>
                    <div class="text-sm text-blue-600">0.8 miles away</div>
                </div>
                <div class="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div class="text-xs font-bold text-slate-400 uppercase mb-1">Ambulance ETA</div>
                    <div class="font-bold text-slate-900">4 Minutes</div>
                    <div class="text-sm text-green-600">Dispatched</div>
                </div>
            </div>
        </div>
    </div>
    `;
}