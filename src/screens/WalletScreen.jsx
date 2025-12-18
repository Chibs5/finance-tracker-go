import React from 'react';
import { Plus, Smartphone, Banknote, Landmark, ChevronLeft, Target } from 'lucide-react';
import TransactionItem from '../components/TransactionItem';

export default function WalletScreen({ currency, getSymbol, accounts, transactions, onAddAccount, onSelectAccount }) {
    const symbol = getSymbol(currency);
    const [filter, setFilter] = React.useState('all'); // 'all', 'income', 'expense'

    const filteredTransactions = transactions.filter(tx => {
        if (filter === 'all') return true;
        return tx.type === filter;
    });

    return (
        <div className="px-6 pt-2 animate-in fade-in slide-in-from-right-4 duration-500 pb-20">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-white text-2xl font-bold">Wallet & Accounts</h1>
                <button onClick={onAddAccount} className="text-emerald-400 text-sm font-medium flex items-center gap-1 bg-emerald-500/10 px-3 py-1.5 rounded-full hover:bg-emerald-500/20 transition-colors">
                    <Plus size={14} /> Add New
                </button>
            </div>

            <div className="space-y-4 mb-8">
                {accounts.map(acc => (
                    <div
                        key={acc.id}
                        onClick={() => onSelectAccount(acc.id)}
                        className="bg-slate-800 p-6 rounded-3xl border border-white/5 relative overflow-hidden active:scale-[0.98] transition-transform cursor-pointer group shadow-2xl shadow-black/20"
                    >
                        <div className={`absolute right-0 top-0 w-32 h-32 bg-${acc.color}-500/10 rounded-full blur-3xl transform translate-x-10 -translate-y-10 group-hover:bg-${acc.color}-500/20 transition-colors`}></div>
                        <div className="flex justify-between items-start relative z-10">
                            <div className="flex gap-4">
                                <div className={`w-14 h-14 rounded-2xl bg-${acc.color}-500/20 flex items-center justify-center text-${acc.color}-400 shadow-lg shadow-${acc.color}-500/10`}>
                                    {acc.type === 'mobile' ? <Smartphone size={28} /> : acc.type === 'cash' ? <Banknote size={28} /> : <Landmark size={28} />}
                                </div>
                                <div>
                                    <h3 className="text-white font-bold text-xl tracking-tight">{acc.name}</h3>
                                    <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mt-1">{acc.type}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-white font-bold text-2xl tracking-tight">{symbol}{acc.balance.toLocaleString()}</p>
                                <div className="flex items-center justify-end gap-1 mt-1 text-slate-500 text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span>View Details</span>
                                    <ChevronLeft size={10} className="rotate-180" />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Detailed Transactions */}
            <h3 className="text-white font-semibold text-lg mb-4 ml-1">Transaction History</h3>
            <div className="bg-slate-800/20 backdrop-blur-sm rounded-[2rem] p-2 border border-white/5">
                <div className="flex p-1 mb-2 bg-slate-800/40 rounded-2xl">
                    {['all', 'income', 'expense'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all capitalize ${filter === f ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:text-white'}`}
                        >
                            {f === 'all' ? 'All' : f === 'expense' ? 'Expenses' : f}
                        </button>
                    ))}
                </div>
                <div className="px-1 pb-1 space-y-2">
                    {filteredTransactions.length > 0 ? (
                        filteredTransactions.map(tx => (
                            <TransactionItem key={tx.id} tx={tx} symbol={symbol} showAccount />
                        ))
                    ) : (
                        <div className="text-center py-12 text-slate-500 text-sm font-medium">No transactions found</div>
                    )}
                </div>
            </div>
        </div>
    );
}
