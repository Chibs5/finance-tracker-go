import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import TransactionItem from '../components/TransactionItem';

export default function Dashboard({ currency, getSymbol, accounts, transactions }) {
    const symbol = getSymbol(currency);
    const totalBalance = accounts.reduce((acc, curr) => acc + curr.balance, 0);

    // Filter Transactions for current month
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    // Sort transactions by date descending (newest first)
    // Note: transactions are already date string ISO from DB

    // Calculate Monthly Totals
    const monthlyTransactions = transactions.filter(tx => {
        const txDate = new Date(tx.date);
        return txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;
    });

    const income = monthlyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const expense = monthlyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0);

    return (
        <div className="px-6 pt-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center mb-8">
                <div><h2 className="text-slate-400 text-sm font-medium">Good Morning, </h2><h1 className="text-white text-2xl font-bold">Alex Morgan</h1></div>
                <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-emerald-400 to-cyan-500 border-2 border-slate-900 shadow-lg"></div>
            </div>

            <div className="w-full bg-slate-800/40 backdrop-blur-md rounded-[2.5rem] p-8 relative overflow-hidden border border-white/5 shadow-2xl shadow-black/30 mb-8 group">
                <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-emerald-500/20 transition-colors duration-500"></div>
                <div className="relative z-10">
                    <p className="text-slate-400 text-sm font-medium mb-1 tracking-wide">Net Worth</p>
                    <h3 className="text-5xl font-bold text-white mb-6 tracking-tight">{symbol}{totalBalance.toLocaleString()}</h3>
                    <div className="flex gap-4">
                        <div className="flex items-center gap-3 bg-emerald-500/10 px-4 py-2.5 rounded-2xl border border-emerald-500/10 backdrop-blur-sm">
                            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 ring-1 ring-inset ring-emerald-500/20"><TrendingUp size={16} strokeWidth={2.5} /></div>
                            <div><span className="block text-[10px] text-emerald-200/60 uppercase tracking-wider font-medium">Income</span><span className="block text-sm font-bold text-emerald-400">+{symbol}{income.toLocaleString()}</span></div>
                        </div>
                        <div className="flex items-center gap-3 bg-rose-500/10 px-4 py-2.5 rounded-2xl border border-rose-500/10 backdrop-blur-sm">
                            <div className="w-8 h-8 rounded-xl bg-rose-500/20 flex items-center justify-center text-rose-400 ring-1 ring-inset ring-rose-500/20"><TrendingDown size={16} strokeWidth={2.5} /></div>
                            <div><span className="block text-[10px] text-rose-200/60 uppercase tracking-wider font-medium">Expense</span><span className="block text-sm font-bold text-rose-400">-{symbol}{expense.toLocaleString()}</span></div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="pb-8">
                <h3 className="text-white font-semibold text-lg mb-4">Recent Activity</h3>
                <div className="space-y-3">
                    {transactions.map(tx => <TransactionItem key={tx.id} tx={tx} symbol={symbol} />)}
                </div>
            </div>
        </div>
    );
}
