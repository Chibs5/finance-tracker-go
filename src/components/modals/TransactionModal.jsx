import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Camera, FileText, ScanLine } from 'lucide-react';

export default function TransactionModal({ onClose, accounts, currency, getSymbol, onSave }) {
    const [type, setType] = useState('expense');
    const [isScanning, setIsScanning] = useState(false);
    const [receiptAttached, setReceiptAttached] = useState(false);

    // Form State
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('Groceries');
    const [accountId, setAccountId] = useState(accounts[0]?.id || '');
    const [toAccountId, setToAccountId] = useState(accounts[1]?.id || '');
    const [loading, setLoading] = useState(false);

    const symbol = getSymbol(currency);

    const expenseCategories = ['Groceries', 'Transport', 'Utilities', 'Entertainment', 'Shopping', 'Health', 'Education', 'Housing'];
    const incomeCategories = ['Salary', 'Freelance', 'Business', 'Investment', 'Gift', 'Other'];

    // Scanning Simulation Logic
    useEffect(() => {
        if (isScanning) {
            const timer = setTimeout(() => {
                setIsScanning(false);
                setReceiptAttached(true);
                // Simulate extracting data from receipt
                setAmount('450.00');
                setDescription('Shoprite Lusaka');
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [isScanning]);

    const handleSubmit = async () => {
        if (!amount || !accountId) return;

        // Overdraft Control
        if (type !== 'income') {
            const selectedAccount = accounts.find(a => a.id === accountId);
            if (selectedAccount && parseFloat(amount) > selectedAccount.balance) {
                alert("Insufficient Funds! You cannot spend more than you have in this wallet.");
                return;
            }
        }

        setLoading(true);
        try {
            await onSave({
                type,
                amount: parseFloat(amount),
                category: type === 'transfer' ? 'Transfer' : category,
                account_id: accountId,
                date: new Date().toISOString(),
                description: description || (type === 'transfer' ? 'Transfer' : category),
                // Simple transfer logic handler check
                ...(type === 'transfer' && {
                    transfer_to_account_id: toAccountId,
                    description: (() => {
                        const targetAcc = accounts.find(a => a.id === toAccountId);
                        return targetAcc ? `Transfer to ${targetAcc.name}` : 'Transfer';
                    })()
                })
            });
            // The parent component handles closing, but let's ensure we reset if needed or just close
        } catch (e) {
            console.error(e);
            setLoading(false);
        }
    };

    if (isScanning) {
        return (
            <div className="absolute inset-0 z-[60] bg-black/95 flex flex-col animate-in fade-in duration-300">
                <div className="relative flex-1 bg-slate-900 overflow-hidden">
                    {/* Camera View */}
                    <div className="absolute inset-0 flex items-center justify-center p-8">
                        <div className="relative w-full aspect-[3/4] rounded-3xl border-2 border-emerald-500/50 overflow-hidden">
                            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl"></div>
                            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl"></div>
                            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl"></div>
                            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-400 rounded-br-xl"></div>
                            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-transparent to-emerald-500/20 border-b-2 border-emerald-400 animate-[scan_2s_ease-in-out_infinite]"></div>

                            {/* Mock Receipt in View */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-30">
                                <FileText size={100} className="text-white" />
                            </div>
                        </div>
                    </div>
                    <div className="absolute top-12 w-full text-center">
                        <div className="inline-flex items-center gap-2 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                            <ScanLine className="animate-pulse text-emerald-400" size={16} />
                            <span className="text-white text-xs font-medium">Scanning Receipt...</span>
                        </div>
                    </div>
                    <button onClick={() => setIsScanning(false)} className="absolute top-6 right-6 p-2 bg-black/50 rounded-full text-white"><X size={24} /></button>
                </div>
            </div>
        );
    }

    return (
        <div className="absolute inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center animate-in fade-in duration-200">
            <div className="bg-slate-900 w-full sm:w-[90%] rounded-t-3xl sm:rounded-3xl p-6 border-t sm:border border-white/10 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-white text-xl font-bold">New Transaction</h2>
                    <button onClick={onClose} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white"><X size={20} /></button>
                </div>

                {/* Tab Switcher */}
                <div className="flex p-1 bg-slate-800 rounded-xl mb-6">
                    {['expense', 'income', 'transfer'].map(t => (
                        <button
                            key={t}
                            onClick={() => setType(t)}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg capitalize transition-all ${type === t ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                <div className="space-y-4">

                    {/* Description Field (Common to all) */}
                    {type !== 'transfer' && (
                        <div>
                            <label className="text-slate-400 text-xs ml-1 mb-1 block">Description</label>
                            <input
                                type="text"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                className="w-full bg-slate-800 rounded-xl p-4 text-white border border-white/5 outline-none placeholder:text-slate-600"
                                placeholder={type === 'income' ? "e.g. Freelance Project Alpha" : "e.g. Grocery Run"}
                            />
                        </div>
                    )}

                    <div>
                        <label className="text-slate-400 text-xs ml-1 mb-1 block">Amount</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{symbol}</span>
                            <input
                                type="number"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                className="w-full bg-slate-800 rounded-xl py-4 pl-10 pr-4 text-white text-xl font-bold border border-white/5 focus:border-emerald-500 outline-none transition-colors"
                                placeholder="0.00"
                            />
                        </div>
                    </div>

                    {type === 'transfer' ? (
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-slate-400 text-xs ml-1 mb-1 block">From</label>
                                <select
                                    value={accountId}
                                    onChange={e => setAccountId(e.target.value)}
                                    className="w-full bg-slate-800 rounded-xl p-3 text-white border border-white/5 outline-none text-sm"
                                >
                                    {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-slate-400 text-xs ml-1 mb-1 block">To</label>
                                <select
                                    value={toAccountId}
                                    onChange={e => setToAccountId(e.target.value)}
                                    className="w-full bg-slate-800 rounded-xl p-3 text-white border border-white/5 outline-none text-sm"
                                >
                                    {accounts.filter(a => a.id !== accountId).map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
                                </select>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div>
                                <label className="text-slate-400 text-xs ml-1 mb-1 block">Category</label>
                                <select
                                    value={category}
                                    onChange={e => setCategory(e.target.value)}
                                    className="w-full bg-slate-800 rounded-xl p-4 text-white border border-white/5 outline-none appearance-none"
                                >
                                    {(type === 'income' ? incomeCategories : expenseCategories).map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>

                            {type === 'expense' && (
                                <div>
                                    <label className="text-slate-400 text-xs ml-1 mb-1 block">Attachment</label>
                                    {receiptAttached ? (
                                        <div className="w-full bg-emerald-500/10 border border-emerald-500/30 border-dashed rounded-xl p-3 flex items-center justify-between">
                                            <div className="flex items-center gap-2 text-emerald-400">
                                                <CheckCircle2 size={16} />
                                                <span className="text-sm font-medium">Receipt Attached</span>
                                            </div>
                                            <button onClick={() => setReceiptAttached(false)} className="p-1 hover:bg-white/10 rounded-full text-slate-400"><X size={14} /></button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => setIsScanning(true)}
                                            className="w-full bg-slate-800 border border-white/10 border-dashed rounded-xl p-3 flex items-center justify-center gap-2 text-slate-400 hover:text-white hover:border-white/30 transition-all"
                                        >
                                            <Camera size={16} />
                                            <span className="text-sm">Scan Receipt / Invoice</span>
                                        </button>
                                    )}
                                </div>
                            )}

                            <div>
                                <label className="text-slate-400 text-xs ml-1 mb-1 block">Account</label>
                                <select
                                    value={accountId}
                                    onChange={e => setAccountId(e.target.value)}
                                    className="w-full bg-slate-800 rounded-xl p-4 text-white border border-white/5 outline-none appearance-none"
                                >
                                    {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name} ({symbol}{acc.balance})</option>)}
                                </select>
                            </div>
                        </>
                    )}

                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold rounded-xl shadow-lg shadow-emerald-500/20 mt-4 disabled:opacity-50"
                    >
                        {loading ? 'Processing...' : (type === 'transfer' ? 'Process Transfer' : 'Save Transaction')}
                    </button>
                </div>
            </div>
        </div>
    );
}
