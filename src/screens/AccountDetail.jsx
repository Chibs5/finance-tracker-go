import React from 'react';
import { ChevronLeft, TrendingUp, TrendingDown } from 'lucide-react';
import TransactionItem from '../components/TransactionItem';

export default function AccountDetail({ account, transactions, currency, getSymbol, onBack }) {
    const symbol = getSymbol(currency);
    const accountTx = transactions.filter(tx => tx.account_id === account.id || tx.transfer_to_account_id === account.id);
    const totalIn = accountTx.filter(t => t.type === 'income' || (t.type === 'transfer' && t.transfer_to_account_id === account.id)).reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const totalOut = accountTx.filter(t => t.type === 'expense' || (t.type === 'transfer' && t.account_id === account.id)).reduce((sum, t) => sum + Math.abs(t.amount), 0);

    return (
        <div className="px-6 pt-2 animate-in slide-in-from-right duration-300 pb-20">
            <div className="flex items-center gap-4 mb-6">
                <button onClick={onBack} className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 hover:text-white">
                    <ChevronLeft size={24} />
                </button>
                <h1 className="text-white text-xl font-bold">{account.name}</h1>
            </div>

            {/* Account Header Card */}
            <div className={`w-full bg-${account.color}-500/10 border border-${account.color}-500/20 rounded-[2.5rem] p-8 mb-8 relative overflow-hidden shadow-2xl shadow-${account.color}-900/20`}>
                <div className={`absolute -right-10 -top-10 w-48 h-48 bg-${account.color}-500/20 rounded-full blur-3xl`}></div>
                <div className="relative z-10 text-center">
                    <p className={`text-${account.color}-200 text-xs font-bold mb-2 uppercase tracking-widest bg-${account.color}-500/10 inline-block px-3 py-1 rounded-full border border-${account.color}-500/20`}>{account.type}</p>
                    <h2 className="text-5xl font-bold text-white mb-2 tracking-tight">{symbol}{account.balance.toLocaleString()}</h2>
                    <p className="text-white/60 text-sm font-medium">Available Balance</p>
                </div>
            </div>

            {/* Mini Analytics */}
            <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-800/40 backdrop-blur-sm p-5 rounded-3xl border border-white/5 shadow-xl shadow-black/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20"><TrendingUp size={16} /></div>
                        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total In</span>
                    </div>
                    <p className="text-white font-bold text-xl">{symbol}{totalIn.toLocaleString()}</p>
                </div>
                <div className="bg-slate-800/40 backdrop-blur-sm p-5 rounded-3xl border border-white/5 shadow-xl shadow-black/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 ring-1 ring-inset ring-rose-500/20"><TrendingDown size={16} /></div>
                        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Out</span>
                    </div>
                    <p className="text-white font-bold text-xl">{symbol}{totalOut.toLocaleString()}</p>
                </div>
            </div>

            <h3 className="text-white font-semibold text-lg mb-4">Account History</h3>
            <div className="space-y-3">
                {accountTx.length > 0 ? (
                    accountTx.map(tx => <TransactionItem key={tx.id} tx={tx} symbol={symbol} />)
                ) : (
                    <div className="text-center py-8 text-slate-500 text-sm">No transactions yet</div>
                )}
            </div>
        </div>
    );
}
