import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function AccountModal({ onClose, currency, getSymbol, onSave }) {
    const symbol = getSymbol(currency);
    const [name, setName] = useState('');
    const [type, setType] = useState('bank');
    const [balance, setBalance] = useState('');

    const handleSave = () => {
        if (!name || !balance) return;
        onSave({
            name,
            type,
            balance: parseFloat(balance),
            currency: currency || 'ZMW',
            color: 'blue' // Default color for now
        });
    };

    return (
        <div className="absolute inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center animate-in fade-in duration-200">
            <div className="bg-slate-900 w-full sm:w-[90%] rounded-t-3xl sm:rounded-3xl p-6 border-t sm:border border-white/10 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
                <div className="flex justify-between items-center mb-6"><h2 className="text-white text-xl font-bold">Add Wallet / Account</h2><button onClick={onClose} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white"><X size={20} /></button></div>
                <div className="space-y-4">
                    <div>
                        <label className="text-slate-400 text-xs ml-1 mb-1 block">Account Name</label>
                        <input
                            type="text"
                            value={name} onChange={e => setName(e.target.value)}
                            className="w-full bg-slate-800 rounded-xl p-4 text-white border border-white/5 outline-none"
                            placeholder="e.g. Zanaaco Savings"
                        />
                    </div>
                    <div>
                        <label className="text-slate-400 text-xs ml-1 mb-1 block">Type</label>
                        <select
                            value={type} onChange={e => setType(e.target.value)}
                            className="w-full bg-slate-800 rounded-xl p-4 text-white border border-white/5 outline-none"
                        >
                            <option value="bank">Bank Account</option>
                            <option value="mobile_money">Mobile Money</option>
                            <option value="cash">Cash</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-slate-400 text-xs ml-1 mb-1 block">Current Balance</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{symbol}</span>
                            <input
                                type="number"
                                value={balance} onChange={e => setBalance(e.target.value)}
                                className="w-full bg-slate-800 rounded-xl py-4 pl-10 pr-4 text-white text-xl font-bold border border-white/5 outline-none"
                                placeholder="0.00"
                            />
                        </div>
                    </div>
                    <button onClick={handleSave} className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold rounded-xl mt-4">Create Account</button>
                </div>
            </div>
        </div>
    );
}
