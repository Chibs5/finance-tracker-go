import React from 'react';
import { Plus, RefreshCw } from 'lucide-react';

export default function SubscriptionsScreen({ currency, getSymbol, subscriptions, onAdd }) {
    const symbol = getSymbol(currency);
    const totalMonthly = subscriptions.reduce((sum, sub) => sum + sub.cost, 0);

    return (
        <div className="px-6 pt-2 animate-in fade-in slide-in-from-right-4 duration-500 pb-20">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-white text-2xl font-bold">Subscriptions</h1>
                <button onClick={onAdd} className="text-emerald-400 text-sm font-medium flex items-center gap-1 bg-emerald-500/10 px-3 py-1.5 rounded-full hover:bg-emerald-500/20 transition-colors">
                    <Plus size={14} /> Add New
                </button>
            </div>

            {/* Summary Card */}
            <div className="w-full bg-gradient-to-br from-indigo-900/40 to-slate-900 rounded-3xl p-6 border border-indigo-500/20 mb-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl -mr-10 -mt-10"></div>
                <div className="relative z-10 flex justify-between items-end">
                    <div>
                        <p className="text-indigo-200 text-sm font-medium mb-1">Total Monthly Fixed Cost</p>
                        <h2 className="text-3xl font-bold text-white">{symbol}{totalMonthly.toLocaleString()}</h2>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                        <RefreshCw size={20} />
                    </div>
                </div>
            </div>

            <h3 className="text-white font-semibold text-lg mb-4">Active Subscriptions</h3>
            <div className="space-y-3">
                {subscriptions.map(sub => {
                    // Logic for Icon and Color based on Name
                    const firstChar = sub.name ? sub.name.charAt(0).toUpperCase() : '?';
                    let colorClass = 'slate';
                    if (['N', 'A', 'Y'].includes(firstChar)) colorClass = 'rose'; // Netflix, Apple, YouTube -> Red
                    else if (['S', 'D', 'L'].includes(firstChar)) colorClass = 'sky';   // Spotify, DStv, Liquid -> Blue
                    else if (['G', 'H'].includes(firstChar)) colorClass = 'emerald'; // Gym, Hulu -> Green
                    else if (['Z', 'O'].includes(firstChar)) colorClass = 'orange';  // Zesco -> Orange

                    // Date Suffix Logic
                    const day = sub.due_day || 1;
                    const suffix = (day > 3 && day < 21) ? 'th' : (day % 10 === 1 ? 'st' : (day % 10 === 2 ? 'nd' : (day % 10 === 3 ? 'rd' : 'th')));

                    return (
                        <div key={sub.id} className="flex items-center justify-between p-4 rounded-3xl bg-slate-800/40 border border-white/5 hover:bg-slate-800/60 transition-colors group cursor-pointer">
                            <div className="flex items-center gap-4">
                                {/* Dynamic Icon */}
                                <div className={`w-12 h-12 rounded-2xl bg-${colorClass}-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-${colorClass}-500/20 group-hover:scale-105 transition-transform`}>
                                    {firstChar}
                                </div>
                                <div>
                                    <h4 className="text-white font-bold text-base">{sub.name}</h4>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <p className="text-slate-400 text-xs font-medium">Due {day}{suffix}</p>
                                        <span className="text-slate-600 text-[10px]">•</span>
                                        <p className="text-slate-400 text-xs font-medium capitalize">{sub.billing_cycle || 'Monthly'}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-white font-bold text-lg">{symbol}{sub.cost.toLocaleString()}</p>
                                <div className="flex justify-end mt-1">
                                    <span className="text-emerald-400 text-[10px] font-bold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">Active</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
