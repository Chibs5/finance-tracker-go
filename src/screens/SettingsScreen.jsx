import React from 'react';
import { ChevronLeft } from 'lucide-react';

export default function SettingsScreen({ currency, setCurrency, currencies }) {
    return (
        <div className="px-6 pt-2 animate-in fade-in slide-in-from-right-4 duration-500">
            <h1 className="text-white text-2xl font-bold mb-6">Settings</h1>
            <div className="bg-slate-800 rounded-2xl p-4 border border-white/5 mb-6">
                <h3 className="text-white font-semibold mb-4">Preferences</h3>
                <div className="mb-4">
                    <label className="text-slate-400 text-xs ml-1 mb-2 block">Primary Currency</label>
                    <div className="relative">
                        <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full bg-slate-900 appearance-none rounded-xl py-3 pl-4 pr-10 text-white border border-white/10 outline-none focus:border-emerald-500 transition-colors">
                            {currencies.map(c => (
                                <option key={c.code} value={c.code}>{c.code} ({c.symbol}) - {c.name}</option>
                            ))}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                            <ChevronLeft size={16} className="-rotate-90" />
                        </div>
                    </div>
                </div>
                <div className="space-y-1">
                    <div className="flex items-center justify-between py-3 border-b border-white/5">
                        <span className="text-slate-300">Dark Mode</span>
                        <div className="w-10 h-6 bg-emerald-500 rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
                    </div>
                    <div className="flex items-center justify-between py-3">
                        <span className="text-slate-300">Push Notifications</span>
                        <div className="w-10 h-6 bg-slate-600 rounded-full relative"><div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
