import { store } from '../../store';
import { Icons } from '../icons';

export function renderDrAI(): string {
    const history = store.chatHistory;

    return `
    <div class="h-[calc(100vh-80px)] flex flex-col bg-slate-50 relative overflow-hidden">
        <!-- Chat Header -->
        <div class="bg-white px-6 py-4 border-b border-slate-200 flex items-center gap-4 shadow-sm z-20">
            <div class="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 flex items-center justify-center text-white shadow-lg">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1v-1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/></svg>
            </div>
            <div>
                <h2 class="text-lg font-bold text-slate-900">Dr. AI</h2>
                <div class="flex items-center gap-2">
                    <span class="relative flex h-2 w-2">
                      <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span class="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    <span class="text-xs text-slate-500 font-medium">Online • Powered by Gemini</span>
                </div>
            </div>
        </div>

        <!-- Chat Area -->
        <div id="chat-container" class="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
            ${history.map(msg => `
                <div class="flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} fade-in">
                    <div class="max-w-[80%] md:max-w-[60%] ${
                        msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm' 
                        : 'bg-white text-slate-700 border border-slate-200 rounded-2xl rounded-tl-sm shadow-sm'
                    } p-4 text-base leading-relaxed">
                        ${msg.text}
                    </div>
                </div>
            `).join('')}
        </div>

        <!-- Input Area -->
        <div class="p-4 bg-white border-t border-slate-200 z-20">
            <form id="chat-form" class="max-w-4xl mx-auto relative flex items-center gap-4">
                <input type="text" id="chat-input" 
                    class="w-full pl-6 pr-14 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    placeholder="Describe your symptoms..."
                    autocomplete="off"
                >
                <button type="submit" class="absolute right-2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30">
                    ${Icons.Send}
                </button>
            </form>
        </div>
    </div>
    `;
}
