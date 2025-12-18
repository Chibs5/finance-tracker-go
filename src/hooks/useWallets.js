import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export function useWallets() {
    const { user } = useAuth();
    const [wallets, setWallets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchWallets = async () => {
            try {
                const { data, error } = await supabase
                    .from('wallets')
                    .select('*')
                    .order('balance', { ascending: false });

                if (error) throw error;
                setWallets(data);
            } catch (error) {
                console.error('Error fetching wallets:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchWallets();

        // Real-time subscription
        const channel = supabase
            .channel('wallets_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'wallets', filter: `user_id=eq.${user.id}` }, (payload) => {
                if (payload.eventType === 'INSERT') {
                    setWallets(prev => [payload.new, ...prev]);
                } else if (payload.eventType === 'UPDATE') {
                    setWallets(prev => prev.map(w => w.id === payload.new.id ? payload.new : w));
                } else if (payload.eventType === 'DELETE') {
                    setWallets(prev => prev.filter(w => w.id !== payload.old.id));
                }
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [user]);

    const addWallet = async (walletData) => {
        const { data, error } = await supabase.from('wallets').insert([{ ...walletData, user_id: user.id }]).select();
        if (error) throw error;
        return data;
    };

    return { wallets, loading, addWallet };
}
