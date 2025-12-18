import React, { useState } from 'react';
// Import useAuth to connect to Supabase
import { useAuth } from '../context/AuthContext';
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    Loader2,
    ArrowRight,
    CheckCircle2,
    AlertCircle,
    ShieldCheck
} from 'lucide-react';

export default function LoginScreen() {
    // 1. Essential Input Fields & Mode State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // 'signin' | 'signup' | 'forgot'
    const [mode, setMode] = useState('signin');

    // 2. UI States (Feedback)
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);

    // Connect to Real Auth Context
    const { signIn, signUp, supabase } = useAuth(); // Assuming useAuth exposes supabase or we import it directly for reset

    // Handler for all form submissions
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Clear previous states
        setError(null);
        setSuccessMsg(null);
        setLoading(true);

        try {
            if (mode === 'forgot') {
                // Logic: Password Reset
                if (!email) throw new Error("Please enter your email address.");
                // We need to import supabase directly or assume it's in context. 
                // For safety, let's import it if useAuth doesn't expose it. 
                // But simpler: useAuth usually exposes helper. I'll stick to import { supabase } from '../lib/supabase' if needed.
                // Let's assume for now we import it or add it to context.
                // Actually, let's just use the supabase client directly for reset if context doesn't have it.
                // I'll add the import at top.
                const { error: resetError } = await import('../lib/supabase').then(m => m.supabase.auth.resetPasswordForEmail(email));
                if (resetError) throw resetError;

                setSuccessMsg("Password reset link sent! Check your inbox.");
                setLoading(false);
                return;
            }

            // Basic Validation
            if (!email.includes('@')) throw new Error("Please enter a valid email.");
            if (password.length < 6) throw new Error("Password must be at least 6 characters.");

            if (mode === 'signup') {
                const { error: upError } = await signUp({ email, password });
                if (upError) throw upError;
                setSuccessMsg("Account created! Check your email to confirm.");
            } else {
                // Sign In
                const { error: inError } = await signIn({ email, password });
                if (inError) throw inError;
                // Success! The User state in App.jsx will update automatically and unmount this screen.
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = (newMode) => {
        setMode(newMode);
        setError(null);
        setSuccessMsg(null);
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-black font-sans selection:bg-emerald-500/30">
            <div className="relative w-full max-w-md h-[850px] bg-slate-900 shadow-2xl overflow-hidden sm:rounded-[3rem] border-8 border-slate-800/50 ring-1 ring-white/10 flex flex-col justify-center p-6">

                {/* Decorative Background Elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl -ml-10 -mb-10"></div>

                {/* Header Section */}
                <div className="relative z-10 mb-8 text-center">
                    <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-500/20">
                        <ShieldCheck size={32} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        {mode === 'signin' ? 'Welcome Back' : mode === 'signup' ? 'Create Account' : 'Reset Password'}
                    </h1>
                    <p className="text-slate-400 text-sm">
                        {mode === 'signin' ? 'Enter your details to access your wallet.' : mode === 'signup' ? 'Start your journey to financial freedom.' : 'Enter your email to restore access.'}
                    </p>
                </div>

                {/* 2. Error & Success Message Container */}
                <div className="min-h-[60px] relative z-10 mb-2">
                    {error && (
                        <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 flex items-start gap-3 animate-in slide-in-from-top-2">
                            <AlertCircle size={18} className="text-rose-400 shrink-0 mt-0.5" />
                            <p className="text-rose-200 text-xs leading-relaxed">{error}</p>
                        </div>
                    )}
                    {successMsg && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex items-start gap-3 animate-in slide-in-from-top-2">
                            <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                            <p className="text-emerald-200 text-xs leading-relaxed">{successMsg}</p>
                        </div>
                    )}
                </div>

                {/* Form Section */}
                <form onSubmit={handleSubmit} className="relative z-10 space-y-4">

                    {/* Email Field */}
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 ml-1 uppercase tracking-wider">Email Address</label>
                        <div className="relative">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                                <Mail size={18} />
                            </div>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={loading}
                                className="w-full bg-slate-800/50 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 border border-white/5 focus:border-emerald-500/50 focus:bg-slate-800 outline-none transition-all disabled:opacity-50"
                                placeholder="alex@example.com"
                            />
                        </div>
                    </div>

                    {/* Password Field (Hidden in Forgot Mode) */}
                    {mode !== 'forgot' && (
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 ml-1 uppercase tracking-wider">Password</label>
                            <div className="relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={loading}
                                    className="w-full bg-slate-800/50 rounded-xl py-4 pl-12 pr-12 text-white placeholder:text-slate-600 border border-white/5 focus:border-emerald-500/50 focus:bg-slate-800 outline-none transition-all disabled:opacity-50"
                                    placeholder="••••••••"
                                />
                                {/* Show/Hide Toggle */}
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors p-1"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Forgot Password Link */}
                    {mode === 'signin' && (
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => toggleMode('forgot')}
                                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
                            >
                                Forgot Password?
                            </button>
                        </div>
                    )}

                    {/* Submit Button (Loading State) */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-900 font-bold py-4 rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin" size={20} />
                        ) : (
                            <>
                                {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
                                {mode !== 'forgot' && <ArrowRight size={20} />}
                            </>
                        )}
                    </button>
                </form>

                {/* 3. Mode Toggling (Footer) */}
                <div className="relative z-10 mt-8 text-center">
                    {mode === 'signin' ? (
                        <p className="text-slate-400 text-sm">
                            Don't have an account?{' '}
                            <button onClick={() => toggleMode('signup')} className="text-emerald-400 font-bold hover:underline">
                                Sign Up
                            </button>
                        </p>
                    ) : (
                        <p className="text-slate-400 text-sm">
                            Already have an account?{' '}
                            <button onClick={() => toggleMode('signin')} className="text-emerald-400 font-bold hover:underline">
                                Sign In
                            </button>
                        </p>
                    )}
                </div>

            </div>
        </div>
    );
}
