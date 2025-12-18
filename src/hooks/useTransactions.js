import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export function useTransactions() {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchTransactions = async () => {
            try {
                const { data, error } = await supabase
                    .from('transactions')
                    .select('*, wallets!account_id(name, color)') // Explicitly join on account_id
                    .order('date', { ascending: false });

                if (error) throw error;

                // Transform for UI if needed (e.g. mapping icons based on category is handled in UI)
                setTransactions(data);
            } catch (error) {
                console.error('Error fetching transactions:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();

        const channel = supabase
            .channel('transactions_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions', filter: `user_id=eq.${user.id}` }, (payload) => {
                // Simple re-fetch or manual merge could work. For now re-fetch for join consistency or simple push
                // Ideally detailed merge:
                if (payload.eventType === 'INSERT') {
                    // New transaction inserted. We might miss the joined wallet info if we just push payload.new
                    // For simplicity in V1, let's just push payload.new and handle missing join gracefully or refetch
                    // Let's refetch single item for correctness
                    supabase.from('transactions').select('*, wallets(name, color)').eq('id', payload.new.id).single()
                        .then(({ data }) => {
                            if (data) setTransactions(prev => [data, ...prev]);
                        });
                }
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };

    }, [user]);

    const addTransaction = async (txData) => {
        const { data, error } = await supabase.from('transactions').insert([{ ...txData, user_id: user.id }]).select();
        if (error) throw error;
        // Note: Trigger or separate logic needed to update wallet balance.
        // For V1, we can do it client-side or assume a backend trigger handles it.
        // Let's implement a simple client-side update for now in the UI logic or here.
        return data;
    };

    return { transactions, loading, addTransaction };
}
