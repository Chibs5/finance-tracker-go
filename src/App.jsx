import React, { useState } from 'react';
import {
  Home, PieChart, Plus, Wallet, Settings, RefreshCw, Wifi
} from 'lucide-react';
import './App.css';

// Screens
// Screens
import Dashboard from './screens/Dashboard';
import WalletScreen from './screens/WalletScreen';
import SubscriptionsScreen from './screens/SubscriptionsScreen';
import SettingsScreen from './screens/SettingsScreen';
import AccountDetail from './screens/AccountDetail';
import LoginScreen from './screens/LoginScreen';
import BudgetScreen from './screens/BudgetScreen';

// Components
import NavButton from './components/Navigation/NavButton';

// Modals
import TransactionModal from './components/modals/TransactionModal';
import AccountModal from './components/modals/AccountModal';
import SubscriptionModal from './components/modals/SubscriptionModal';
import BudgetModal from './components/modals/BudgetModal';

// Context & Hooks
import { useAuth } from './context/AuthContext';
import { useWallets } from './hooks/useWallets';
import { useTransactions } from './hooks/useTransactions';
import { useSubscriptions } from './hooks/useSubscriptions';
import { useBudgets } from './hooks/useBudgets';

export default function App() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeModal, setActiveModal] = useState(null);
  const [currency, setCurrency] = useState('ZMW');
  const [selectedAccountId, setSelectedAccountId] = useState(null);

  // Real Data Hooks
  const { wallets: accounts, loading: loadingWallets, addWallet } = useWallets();
  const { transactions, loading: loadingTx, addTransaction } = useTransactions();
  const { subscriptions, loading: loadingSubs, addSubscription } = useSubscriptions();
  const { budgets, loading: loadingBudgets, addBudget } = useBudgets();

  const currencies = [
    { code: 'ZMW', symbol: 'K', name: 'Zambian Kwacha' },
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'ZAR', symbol: 'R', name: 'South African Rand' }
  ];

  const getSymbol = (code) => currencies.find(c => c.code === code)?.symbol || code;

  if (!user) {
    return <LoginScreen />;
  }

  const handleFabClick = () => {
    if (activeTab === 'budget') {
      setActiveModal('budget');
    } else if (activeTab === 'subscriptions') {
      setActiveModal('subscription');
    } else {
      setActiveModal('transaction');
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard currency={currency} getSymbol={getSymbol} accounts={accounts} transactions={transactions} />;
      case 'wallet':
        if (selectedAccountId) {
          const account = accounts.find(a => a.id === selectedAccountId);
          return <AccountDetail account={account} transactions={transactions} currency={currency} getSymbol={getSymbol} onBack={() => setSelectedAccountId(null)} />;
        }
        return <WalletScreen currency={currency} getSymbol={getSymbol} accounts={accounts} transactions={transactions} onAddAccount={() => setActiveModal('account')} onSelectAccount={setSelectedAccountId} />;
      case 'subscriptions':
        return <SubscriptionsScreen currency={currency} getSymbol={getSymbol} subscriptions={subscriptions} onAdd={() => setActiveModal('subscription')} />;
      case 'budget':
        return <BudgetScreen currency={currency} getSymbol={getSymbol} budgets={budgets} transactions={transactions} />;
      case 'settings':
        return <SettingsScreen currency={currency} setCurrency={setCurrency} currencies={currencies} />;
      default:
        return <Dashboard currency={currency} getSymbol={getSymbol} accounts={accounts} transactions={transactions} />;
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-black font-sans selection:bg-emerald-500/30">
      <div className="relative w-full max-w-md h-[850px] bg-slate-900 shadow-2xl overflow-hidden sm:rounded-[3rem] border-8 border-slate-800/50 ring-1 ring-white/10 flex flex-col">
        {/* Status Bar */}
        <div className="h-12 w-full flex justify-between items-center px-6 pt-2 text-white/70 text-xs font-medium z-50">
          <span>9:41</span>
          <div className="flex gap-2 items-center">
            <Wifi size={14} />
            <div className="w-6 h-3 bg-white/20 rounded-sm overflow-hidden relative">
              <div className="absolute left-0 top-0 h-full w-3/4 bg-white"></div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden relative scrollbar-hide pb-24">
          {renderContent()}
        </div>

        {/* Global FAB */}
        <div className="absolute bottom-24 right-6 z-40">
          <button onClick={handleFabClick} className="h-14 w-14 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/40 flex items-center justify-center text-slate-900 transition-transform active:scale-95 hover:bg-emerald-400">
            <Plus size={28} strokeWidth={2.5} />
          </button>
        </div>

        {/* Bottom Navigation */}
        <div className="absolute bottom-0 w-full h-20 bg-slate-900/80 backdrop-blur-xl border-t border-white/5 flex justify-around items-center px-2 z-50">
          <NavButton icon={Home} label="Home" isActive={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setSelectedAccountId(null); }} />
          <NavButton icon={Wallet} label="Wallet" isActive={activeTab === 'wallet'} onClick={() => { setActiveTab('wallet'); setSelectedAccountId(null); }} />
          <NavButton icon={RefreshCw} label="Subs" isActive={activeTab === 'subscriptions'} onClick={() => setActiveTab('subscriptions')} />
          <NavButton icon={PieChart} label="Budget" isActive={activeTab === 'budget'} onClick={() => setActiveTab('budget')} />
          <NavButton icon={Settings} label="Settings" isActive={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </div>

        {/* --- MODALS --- */}
        {/* NOTE: Passing add functions, but Modals need refactoring to use them. */}
        {activeModal === 'transaction' && (
          <TransactionModal
            onClose={() => setActiveModal(null)}
            accounts={accounts}
            currency={currency}
            getSymbol={getSymbol}
            onSave={async (data) => {
              await addTransaction(data);
              setActiveModal(null);
            }}
          />
        )}
        {activeModal === 'budget' && (
          <BudgetModal
            onClose={() => setActiveModal(null)}
            currency={currency}
            getSymbol={getSymbol}
            onSave={async (data) => {
              await addBudget(data);
              setActiveModal(null);
            }}
          />
        )}
        {activeModal === 'account' && (
          <AccountModal
            onClose={() => setActiveModal(null)}
            currency={currency}
            getSymbol={getSymbol}
            onSave={async (data) => {
              await addWallet(data);
              setActiveModal(null);
            }}
          />
        )}
        {activeModal === 'subscription' && (
          <SubscriptionModal
            onClose={() => setActiveModal(null)}
            accounts={accounts}
            currency={currency}
            getSymbol={getSymbol}
            onSave={async (data) => {
              await addSubscription(data);
              setActiveModal(null);
            }}
          />
        )}
      </div>
    </div>
  );
}
