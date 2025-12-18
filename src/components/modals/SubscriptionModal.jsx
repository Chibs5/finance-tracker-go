import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function SubscriptionModal({ onClose, accounts, currency, getSymbol, onSave }) {
    const symbol = getSymbol(currency);
    const [name, setName] = useState('');
    const [cost, setCost] = useState('');
    const [dueDay, setDueDay] = useState('');
    const [accountId, setAccountId] = useState(accounts[0]?.id || '');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!name || !cost || !accountId) return;
        setLoading(true);
        try {
            await onSave({
                name,
                cost: parseFloat(cost),
                due_day: parseInt(dueDay) || 1,
                linked_account_id: accountId,
                billing_cycle: 'monthly', // Default
                auto_pay: false
            });
        } catch (e) {
            console.error(e);
            setLoading(false);
        }
    };

    return (
        <div className="absolute inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center animate-in fade-in duration-200">
            <div className="bg-slate-900 w-full sm:w-[90%] rounded-t-3xl sm:rounded-3xl p-6 border-t sm:border border-white/10 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
                <div className="flex justify-between items-center mb-6"><h2 className="text-white text-xl font-bold">New Subscription</h2><button onClick={onClose} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white"><X size={20} /></button></div>
                <div className="space-y-4">
                    <div><label className="text-slate-400 text-xs ml-1 mb-1 block">Service Name</label><input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-slate-800 rounded-xl p-4 text-white border border-white/5 outline-none" placeholder="e.g. Netflix" /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-slate-400 text-xs ml-1 mb-1 block">Cost</label><div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{symbol}</span><input type="number" value={cost} onChange={e => setCost(e.target.value)} className="w-full bg-slate-800 rounded-xl py-4 pl-10 pr-4 text-white font-bold border border-white/5 outline-none" placeholder="0.00" /></div></div>
                        <div><label className="text-slate-400 text-xs ml-1 mb-1 block">Due Day</label><input type="number" min="1" max="31" value={dueDay} onChange={e => setDueDay(e.target.value)} className="w-full bg-slate-800 rounded-xl p-4 text-white border border-white/5 outline-none" placeholder="e.g. 5" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-slate-400 text-xs ml-1 mb-1 block">Frequency</label><select className="w-full bg-slate-800 rounded-xl p-4 text-white border border-white/5 outline-none"><option>Monthly</option><option>Yearly</option></select></div>
                        <div><label className="text-slate-400 text-xs ml-1 mb-1 block">Payment Method</label><select value={accountId} onChange={e => setAccountId(e.target.value)} className="w-full bg-slate-800 rounded-xl p-4 text-white border border-white/5 outline-none text-sm">
                            {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
                        </select></div>
                    </div>
                    <button onClick={handleSave} disabled={loading} className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold rounded-xl mt-4 disabled:opacity-50">Add Subscription</button>
                </div>
            </div>
        </div>
    );
}
