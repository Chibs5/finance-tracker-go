import React from 'react';
import {
    LayoutGrid, ShoppingBag, Car, Zap, Clapperboard, ShoppingCart, HeartPulse, GraduationCap, Home,
    Banknote, Laptop, Briefcase, TrendingUp, Gift, MoreHorizontal, ArrowRightLeft, Smartphone
} from 'lucide-react';

const CATEGORY_MAP = {
    // Expenses
    'Groceries': { icon: ShoppingCart },
    'Transport': { icon: Car },
    'Utilities': { icon: Zap },
    'Entertainment': { icon: Clapperboard },
    'Shopping': { icon: ShoppingBag },
    'Health': { icon: HeartPulse },
    'Education': { icon: GraduationCap },
    'Housing': { icon: Home },

    // Income
    'Salary': { icon: Banknote },
    'Freelance': { icon: Laptop },
    'Business': { icon: Briefcase },
    'Investment': { icon: TrendingUp },
    'Gift': { icon: Gift },
    'Other': { icon: MoreHorizontal },

    // System
    'Transfer': { icon: ArrowRightLeft },
};

export default function TransactionItem({ tx, symbol, showAccount }) {
    // 1. Determine Icon
    // Check direct category match, or fallback to type-based defaults
    const mapping = CATEGORY_MAP[tx.category] || {};
    const Icon = mapping.icon || (tx.type === 'transfer' ? ArrowRightLeft : LayoutGrid);

    // 2. Determine Color based on Type (User requested Red for Expense, Green for Income)
    let colorClass = 'slate';
    // We'll use specific tailwind color names we know work in the template logic 
    // (bg-COLOR-500/20 text-COLOR-400)
    if (tx.type === 'income') colorClass = 'emerald';
    else if (tx.type === 'expense') colorClass = 'rose';
    else if (tx.type === 'transfer') colorClass = 'blue';

    const accName = tx.wallets?.name || 'Account'; // Joined from Supabase

    // Format Date
    const dateStr = new Date(tx.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

    return (
        <div className="flex items-center justify-between p-4 rounded-3xl bg-slate-800/40 hover:bg-slate-800/60 transition-colors border border-white/5 hover:border-white/10 cursor-pointer group">
            <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-${colorClass}-500/20 text-${colorClass}-400 group-hover:scale-110 transition-transform shadow-lg shadow-${colorClass}-500/10`}>
                    <Icon size={22} strokeWidth={2.5} />
                </div>
                <div>
                    <h4 className="text-white font-bold text-sm tracking-wide">{tx.description || tx.category || 'Transaction'}</h4>
                    <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-slate-400 text-xs font-medium">{dateStr}</p>
                        {tx.category && <><span className="text-slate-600 text-[10px]">•</span><p className="text-slate-400 text-xs font-medium">{tx.category}</p></>}
                        {showAccount && <><span className="text-slate-600 text-[10px]">•</span><p className="text-slate-400 text-xs font-medium">{accName}</p></>}
                    </div>
                </div>
            </div>
            <span className={`font-bold text-sm ${tx.type === 'income' ? 'text-emerald-400' : tx.type === 'transfer' ? 'text-blue-400' : 'text-white'}`}>
                {tx.type === 'income' ? '+' : tx.type === 'expense' ? '' : ''}{symbol}{Math.abs(tx.amount).toLocaleString()}
            </span>
        </div>
    );
}
