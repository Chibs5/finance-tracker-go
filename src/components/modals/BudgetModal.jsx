import React, { useState } from 'react';
import { X, Check, AlertCircle, Calendar, DollarSign, Tag, RefreshCw, Clock } from 'lucide-react';

const CATEGORIES = [
    'Groceries', 'Transport', 'Utilities', 'Entertainment',
    'Shopping', 'Health', 'Education', 'Housing',
    'Trip', 'Wedding', 'Other'
];

export default function BudgetModal({ onClose, onSave, currency, getSymbol }) {
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState(CATEGORIES[0]);
    const [type, setType] = useState('Monthly'); // 'Monthly' or 'One-off'
    const [rollover, setRollover] = useState(false);
    const [expiryDate, setExpiryDate] = useState('');
    const [alertThreshold, setAlertThreshold] = useState('80');
    const [loading, setLoading] = useState(false);

    const symbol = getSymbol(currency);

    const handleSubmit = async () => {
        if (!amount) return;
        setLoading(true);
        try {
            const dataToSave = {
                category,
                limit_amount: parseFloat(amount),
                type: type === 'Monthly' ? 'monthly' : 'one_off',
                rollover_enabled: rollover,
                alert_threshold: parseInt(alertThreshold),
                ...(type === 'One-off' && { expiry_date: expiryDate }),
                rollover_amount: 0 // Init 0
            };
            console.log('Modal submitting:', dataToSave);
            await onSave(dataToSave);
        } catch (e) {
            console.error('Modal Error:', e);
            setLoading(false);
        }
    };

    return (
        <div className="absolute inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto" onClick={onClose}></div>

            {/* Modal Content */}
            <div className="w-full sm:w-[90%] max-w-sm bg-slate-900 border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 pointer-events-auto animate-in slide-in-from-bottom duration-300 relative shadow-2xl">

                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-white">New Budget</h2>
                        <p className="text-slate-400 text-xs">Set spending limits</p>
                    </div>
                    <button onClick={onClose} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Amount Input */}
                <div className="mb-6">
                    <label className="text-xs font-medium text-slate-400 mb-2 block uppercase tracking-wider">Budget Limit</label>
                    <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-emerald-500">{symbol}</span>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0.00"
                            className="w-full bg-slate-800/50 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-3xl font-bold text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all"
                            autoFocus
                        />
                    </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700">

                    {/* Category Selection */}
                    <div>
                        <label className="text-xs font-medium text-slate-400 mb-1.5 block">Category</label>
                        <div className="grid grid-cols-3 gap-2">
                            {CATEGORIES.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setCategory(cat)}
                                    className={`px-2 py-2 rounded-xl text-xs font-medium transition-all border ${category === cat
                                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                                        : 'bg-slate-800/50 border-white/5 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Type Toggle */}
                    <div className="flex bg-slate-800/50 p-1 rounded-xl border border-white/5">
                        {['Monthly', 'One-off'].map((t) => (
                            <button
                                key={t}
                                onClick={() => setType(t)}
                                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${type === t
                                    ? 'bg-slate-700 text-white shadow-lg'
                                    : 'text-slate-500 hover:text-slate-300'
                                    }`}
                            >
                                {t}
                            </button>
                        ))}
                    </div>

                    {/* Conditional Fields based on Type */}
                    {type === 'One-off' && (
                        <div className="animate-in fade-in slide-in-from-top-2">
                            <label className="text-xs font-medium text-slate-400 mb-1.5 block">Expiry Date</label>
                            <input
                                type="date"
                                value={expiryDate}
                                onChange={(e) => setExpiryDate(e.target.value)}
                                className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500/50"
                            />
                        </div>
                    )}

                    {type === 'Monthly' && (
                        <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-xl border border-white/5 animate-in fade-in">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${rollover ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700/50 text-slate-500'}`}>
                                    <RefreshCw size={18} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-white">Rollover Unused</p>
                                    <p className="text-[10px] text-slate-500">Add remaining to next month</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setRollover(!rollover)}
                                className={`w-11 h-6 rounded-full transition-colors relative ${rollover ? 'bg-emerald-500' : 'bg-slate-700'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${rollover ? 'left-6' : 'left-1'}`}></div>
                            </button>
                        </div>
                    )}

                    {/* Alert Threshold */}
                    <div>
                        <div className="flex justify-between items-center mb-1.5">
                            <label className="text-xs font-medium text-slate-400">Alert me at</label>
                            <span className="text-xs font-bold text-emerald-400">{alertThreshold}%</span>
                        </div>
                        <input
                            type="range"
                            min="50"
                            max="100"
                            step="5"
                            value={alertThreshold}
                            onChange={(e) => setAlertThreshold(e.target.value)}
                            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                        />
                    </div>
                </div>

                {/* Save Button */}
                <button
                    onClick={handleSubmit}
                    disabled={!amount || loading}
                    className="w-full mt-6 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 font-bold py-4 rounded-2xl shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                    {loading ? <RefreshCw size={20} className="animate-spin" /> : <><Check size={20} /> Create Budget</>}
                </button>

            </div>
        </div>
    );
}
