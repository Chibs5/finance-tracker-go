import React, { useState, useMemo } from 'react';
import {
    ChevronLeft,
    ChevronRight,
    Calendar,
    RefreshCw,
    Sparkles,
    Clock,
    ShieldAlert,
    Pen,
    Plus,
    FileText,
    LayoutGrid,
    ShoppingCart, Car, Zap, Clapperboard, ShoppingBag, HeartPulse, GraduationCap, Home, MoreHorizontal, Plane, Gift, BellRing
} from 'lucide-react';

// Using the existing TransactionItem or an internal one if simplified view needed
// We will use an internal one matching the user's snippet for exact fidelity
function InternalTransactionItem({ tx, symbol, showAccount }) {
    const Icon = tx.icon || LayoutGrid;
    const accName = tx.wallets?.name || 'Account'; // Adapted for DB join

    // Safety check for symbol rendering
    const displaySymbol = typeof symbol === 'string' ? symbol : '$';

    // Map category to icon roughly if not provided
    const getIcon = (cat) => {
        if (!cat) return LayoutGrid;
        if (cat.includes('Grocer')) return ShoppingCart;
        if (cat.includes('Trans')) return Car;
        return LayoutGrid;
    }
    const DisplayIcon = tx.icon || getIcon(tx.category);

    return (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/40 hover:bg-slate-800/60 transition-colors border border-transparent hover:border-white/5 cursor-pointer group">
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-slate-500/20 text-slate-400 group-hover:scale-110 transition-transform`}>
                    <DisplayIcon size={20} />
                </div>
                <div>
                    <h4 className="text-white font-medium text-sm">{tx.description || tx.category}</h4>
                    <div className="flex items-center gap-2">
                        <p className="text-slate-500 text-[10px]">{new Date(tx.date).toLocaleDateString()}</p>
                        {tx.category && <><span className="text-slate-600 text-[10px]">•</span><p className="text-slate-400 text-[10px]">{tx.category}</p></>}
                        {showAccount && <><span className="text-slate-600 text-[10px]">•</span><p className="text-slate-400 text-[10px]">{accName}</p></>}
                    </div>
                </div>
            </div>
            <span className={`font-semibold text-sm ${tx.type === 'income' ? 'text-emerald-400' : tx.type === 'transfer' ? 'text-blue-400' : 'text-white'}`}>
                {tx.type === 'income' ? '+' : tx.type === 'expense' ? '' : ''}{displaySymbol}{Math.abs(tx.amount).toLocaleString()}
            </span>
        </div>
    );
}

const CATEGORY_ICONS_MAP = {
    'Groceries': ShoppingCart,
    'Transport': Car,
    'Utilities': Zap,
    'Entertainment': ShoppingBag,
    'Shopping': ShoppingBag,
    'Health': HeartPulse,
    'Education': GraduationCap,
    'Housing': Home,
    'Other': MoreHorizontal,
    'Trip': Plane,
    'Wedding': Gift
};


export default function BudgetScreen({ currency, getSymbol, budgets = [], transactions = [] }) {
    // Safe fallback if getSymbol prop is missing or not a function
    let symbol = '$';
    if (typeof getSymbol === 'function') {
        symbol = getSymbol(currency);
    } else if (typeof currency === 'string') {
        symbol = currency;
    }

    const [currentMonthIndex, setCurrentMonthIndex] = useState(2);
    const [selectedBudget, setSelectedBudget] = useState(null); // State for drill-down view

    // Mock Month Navigation
    const months = ['August 2025', 'September 2025', 'October 2025', 'November 2025'];
    const currentMonthName = months[currentMonthIndex]; // For display

    // Real Date Logic for filtering
    const currentDate = new Date(); // Use real date for calc
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const currentDay = currentDate.getDate();
    const daysRemaining = daysInMonth - currentDay + 1;

    // --- DATA TRANSFORMATION ---
    // We need to calculate 'spent' and map 'limit_amount' -> 'limit'
    const processedBudgets = useMemo(() => {
        return budgets.map(b => {
            // Calculate spent from transactions
            const spent = transactions
                .filter(t =>
                    t.type === 'expense' &&
                    t.category === b.category &&
                    new Date(t.date).getMonth() === currentDate.getMonth() &&
                    new Date(t.date).getFullYear() === currentDate.getFullYear()
                )
                .reduce((sum, t) => sum + Math.abs(t.amount), 0);

            return {
                ...b,
                name: b.name || b.category, // Use custom name or fallback to category
                limit: b.limit_amount, // Map DB field to UI field
                spent: spent,
                type: b.type === 'monthly' ? 'Monthly' : 'One-off', // Map DB enum to UI string
                expiryDate: b.expiry_date,
                rolloverAmount: b.rollover_amount || 0,
                icon: CATEGORY_ICONS_MAP[b.category] || LayoutGrid
            };
        });
    }, [budgets, transactions]);


    // Filter budgets based on type
    const monthlyBudgets = processedBudgets.filter(b => b.type === 'Monthly');
    const oneOffBudgets = processedBudgets.filter(b => b.type === 'One-off');

    // Aggregate calculations
    const totalLimit = processedBudgets.reduce((acc, b) => acc + b.limit, 0);
    const totalSpent = processedBudgets.reduce((acc, b) => acc + b.spent, 0);

    // Safe Daily Spend Logic
    // Formula: (Total Limit - Total Spent) / Days Remaining
    // If negative, it means 0 safe spend
    const remainingTotal = totalLimit - totalSpent;
    const safeDailySpend = daysRemaining > 0 ? (remainingTotal / daysRemaining) : 0;

    // Progress Ring Logic
    const totalProgress = totalLimit > 0 ? Math.min(100, Math.round((totalSpent / totalLimit) * 100)) : 0;
    const ringCircumference = 2 * Math.PI * 50;
    const ringDashoffset = ringCircumference - (totalProgress / 100) * ringCircumference;

    // Helper for dynamic color logic based on percentage spent
    const getStatusColor = (spent, limit) => {
        const pct = limit > 0 ? (spent / limit) * 100 : 0;
        if (pct > 90) return { text: 'text-rose-400', bg: 'bg-rose-500', border: 'border-rose-500/50', glow: 'shadow-[0_0_15px_rgba(244,63,94,0.3)]' };
        if (pct >= 75) return { text: 'text-amber-400', bg: 'bg-amber-500', border: 'border-amber-500/30', glow: '' };
        return { text: 'text-emerald-400', bg: 'bg-emerald-500', border: 'border-emerald-500/30', glow: '' };
    };

    // --- DRILL-DOWN VIEW (When a user clicks a budget card) ---
    if (selectedBudget) {
        const budgetTransactions = transactions.filter(t => t.category === selectedBudget.category); // Filter by category
        const styles = getStatusColor(selectedBudget.spent, selectedBudget.limit);
        const percent = selectedBudget.limit > 0 ? Math.round((selectedBudget.spent / selectedBudget.limit) * 100) : 0;
        const remaining = selectedBudget.limit - selectedBudget.spent;
        const CategoryIcon = selectedBudget.icon || LayoutGrid;

        return (
            <div className="px-6 pt-2 animate-in slide-in-from-right duration-300 pb-32">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSelectedBudget(null)} className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 hover:text-white transition-colors border border-white/5">
                            <ChevronLeft size={24} />
                        </button>
                        <h1 className="text-white text-xl font-bold">{selectedBudget.name}</h1>
                    </div>
                    <button className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white border border-white/5">
                        <Pen size={18} />
                    </button>
                </div>

                {/* Hero Card for Selected Budget */}
                <div className={`w-full bg-slate-800/80 border ${styles.border} rounded-3xl p-6 mb-6 relative overflow-hidden backdrop-blur-md`}>
                    <div className={`absolute top-0 right-0 w-32 h-32 ${styles.bg} opacity-10 rounded-full blur-3xl -mr-10 -mt-10`}></div>
                    <div className="relative z-10 text-center">
                        <div className={`w-16 h-16 mx-auto rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center mb-4 ${styles.text}`}>
                            <CategoryIcon size={32} />
                        </div>
                        <h2 className="text-4xl font-bold text-white mb-1">{symbol}{selectedBudget.spent.toLocaleString()}</h2>
                        <p className="text-slate-400 text-xs uppercase tracking-wider mb-4">Spent of {symbol}{selectedBudget.limit.toLocaleString()}</p>

                        <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden mb-2">
                            <div className={`h-full rounded-full transition-all duration-1000 ${styles.bg}`} style={{ width: `${Math.min(100, percent)}%` }}></div>
                        </div>
                        <div className="flex justify-between text-xs font-medium">
                            <span className={styles.text}>{percent}% Used</span>
                            <span className="text-slate-400">{symbol}{remaining.toLocaleString()} Remaining</span>
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-white font-semibold text-lg">History</h3>
                    <button className="text-xs text-emerald-400 font-medium flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20">
                        <Plus size={12} /> Log Expense
                    </button>
                </div>

                <div className="space-y-3">
                    {budgetTransactions.length > 0 ? (
                        budgetTransactions.map(tx => <InternalTransactionItem key={tx.id} tx={tx} symbol={symbol} />)
                    ) : (
                        <div className="text-center py-12">
                            <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-3">
                                <FileText size={24} className="text-slate-600" />
                            </div>
                            <p className="text-slate-500 text-sm">No transactions found for {selectedBudget.category}</p>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // --- MAIN BUDGET OVERVIEW ---
    return (
        <div className="px-6 pt-2 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-32">
            <div className="flex justify-between items-center mb-6">
                <button onClick={() => setCurrentMonthIndex(Math.max(0, currentMonthIndex - 1))} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors"><ChevronLeft size={20} /></button>
                <div className="flex items-center gap-2 bg-slate-800 px-4 py-1.5 rounded-full border border-white/5">
                    <Calendar size={14} className="text-emerald-400" />
                    <span className="text-white font-bold text-sm">October 2025</span>
                </div>
                <button onClick={() => setCurrentMonthIndex(Math.min(months.length - 1, currentMonthIndex + 1))} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors"><ChevronRight size={20} /></button>
            </div>

            <h1 className="text-white text-2xl font-bold mb-6">Smart Budget</h1>

            {/* Smart Header (Daily Safe Spend) */}
            <div className="w-full bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 border border-white/5 shadow-xl mb-8 flex items-center justify-between relative overflow-hidden backdrop-blur-sm">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
                <div className="relative z-10">
                    <p className="text-slate-400 text-xs font-medium mb-1">Daily Safe Spend</p>
                    <h2 className="text-3xl font-bold text-white mb-2">{symbol}{Math.max(0, safeDailySpend).toLocaleString(undefined, { maximumFractionDigits: 0 })}</h2>
                    <p className="text-emerald-400/80 text-[10px] leading-tight max-w-[120px]">
                        Safe to spend daily to stay on track this month.
                    </p>
                </div>
                <div className="relative w-24 h-24 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90 drop-shadow-lg">
                        <circle cx="48" cy="48" r="40" stroke="#1e293b" strokeWidth="8" fill="transparent" />
                        <circle
                            cx="48" cy="48" r="40"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={ringCircumference}
                            strokeDashoffset={ringDashoffset}
                            strokeLinecap="round"
                            className={`${totalProgress > 90 ? 'text-rose-500' : 'text-emerald-500'} transition-all duration-1000`}
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-white font-bold text-sm">{totalProgress}%</span>
                        <span className="text-[9px] text-slate-500">Used</span>
                    </div>
                </div>
            </div>

            {/* Section A: Monthly Recurring Budgets */}
            <div className="mb-8">
                <h3 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
                    Monthly Budgets
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-white/5">{monthlyBudgets.length}</span>
                </h3>

                <div className="space-y-4">
                    {monthlyBudgets.map(b => {
                        const styles = getStatusColor(b.spent, b.limit);
                        const percent = b.limit > 0 ? Math.round((b.spent / b.limit) * 100) : 0;
                        const remaining = b.limit - b.spent;
                        const isOver = remaining < 0;
                        const Icon = b.icon || LayoutGrid;

                        return (
                            <div
                                key={b.id}
                                onClick={() => setSelectedBudget(b)}
                                className={`bg-slate-800/60 p-5 rounded-3xl border ${isOver ? 'border-rose-500/50' : 'border-white/5'} relative overflow-hidden transition-all active:scale-[0.98] cursor-pointer hover:bg-slate-800/80 ${isOver ? styles.glow : ''}`}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center border border-white/5 ${styles.text}`}>
                                            <Icon size={20} />
                                        </div>
                                        <div>
                                            <h4 className="text-white font-bold text-sm">{b.category}</h4>
                                            {b.rolloverAmount > 0 && (
                                                <div className="flex items-center gap-1 mt-0.5">
                                                    <RefreshCw size={10} className="text-emerald-400" />
                                                    <span className="text-[10px] text-emerald-400">Includes {symbol}{b.rolloverAmount} rollover</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        {isOver ? (
                                            <span className="text-rose-400 font-bold text-xs bg-rose-500/10 px-2 py-1 rounded-lg border border-rose-500/20">Over Budget</span>
                                        ) : (
                                            <span className="text-slate-400 text-xs font-medium">{symbol}{remaining.toLocaleString()} left</span>
                                        )}
                                    </div>
                                </div>
                                <div className="relative h-4 w-full bg-slate-900 rounded-full overflow-hidden shadow-inner mb-2">
                                    <div className={`h-full rounded-full transition-all duration-1000 ${styles.bg} ${isOver ? 'animate-pulse' : ''}`} style={{ width: `${Math.min(100, percent)}%` }}></div>
                                </div>
                                <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                                    <span>{percent}% Used</span>
                                    <div className="flex items-center gap-1">
                                        <span>Limit: {symbol}{b.limit.toLocaleString()}</span>
                                        <ChevronRight size={12} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Section B: One-Off Budgets */}
            {oneOffBudgets.length > 0 && (
                <div className="mb-20">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-white font-semibold text-lg flex items-center gap-2">
                            One-Time Projects
                            <Sparkles size={14} className="text-purple-400" />
                        </h3>
                    </div>
                    <div className="space-y-4">
                        {oneOffBudgets.map(b => {
                            const styles = getStatusColor(b.spent, b.limit);
                            const percent = b.limit > 0 ? Math.round((b.spent / b.limit) * 100) : 0;
                            const Icon = b.icon || Sparkles;
                            return (
                                <div
                                    key={b.id}
                                    onClick={() => setSelectedBudget(b)}
                                    className="bg-slate-800/40 p-5 rounded-2xl border-2 border-dashed border-purple-500/20 relative group hover:border-purple-500/40 transition-all active:scale-[0.98] cursor-pointer"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400">
                                                <Icon size={20} />
                                            </div>
                                            <div>
                                                <h4 className="text-white font-bold text-sm">{b.name}</h4>
                                                <div className="flex items-center gap-2 mt-0.5 text-slate-400">
                                                    <span className="text-[10px] bg-white/5 px-1.5 py-0.5 rounded-md">{b.category}</span>
                                                    <span className="text-[10px] flex items-center gap-1"><Clock size={8} /> {b.expiryDate}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <span className={`text-sm font-bold ${styles.text}`}>{symbol}{b.spent.toLocaleString()} / {symbol}{b.limit.toLocaleString()}</span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-700/50 rounded-full overflow-hidden">
                                        <div className="h-full bg-purple-500 rounded-full" style={{ width: `${percent}%` }}></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {budgets.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 opacity-50">
                    <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                        <ShieldAlert size={40} className="text-slate-600" />
                    </div>
                    <h3 className="text-white font-bold mb-1">No Budgets Set</h3>
                    <p className="text-slate-500 text-sm">Set limits, save more.</p>
                </div>
            )}
        </div>
    );
}
