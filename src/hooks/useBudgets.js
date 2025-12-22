import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export function useBudgets() {
    const { user } = useAuth();
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchBudgets = async () => {
            try {
                const today = new Date().toISOString().split('T')[0];
                const { data, error } = await supabase
                    .from('budgets')
                    .select('*');

                if (error) throw error;

                // Client-side active check for safety
                // We return ALL budgets here and let the UI decide what to show based on expiry
                const active = data.filter(b => {
                    if (b.type === 'monthly') return true;
                    if (b.type === 'one_off' && b.expiry_date) {
                        return new Date(b.expiry_date) >= new Date();
                    }
                    return false;
                });

                setBudgets(active);
            } catch (error) {
                console.error('Error fetching budgets:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBudgets();

        const channel = supabase
            .channel('budgets_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'budgets', filter: `user_id=eq.${user.id}` }, (payload) => {
                if (payload.eventType === 'INSERT') {
                    setBudgets(prev => [...prev, payload.new]);
                } else if (payload.eventType === 'UPDATE') {
                    setBudgets(prev => prev.map(b => b.id === payload.new.id ? payload.new : b));
                } else if (payload.eventType === 'DELETE') {
                    setBudgets(prev => prev.filter(b => b.id !== payload.old.id));
                }
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [user]);

    const addBudget = async (budgetData) => {
        // console.log('Adding budget with User ID:', user?.id);
        const { data, error } = await supabase.from('budgets').insert([{ ...budgetData, user_id: user.id }]).select();

        if (error) {
            console.error('Supabase Error:', error);
            throw error;
        }
        return data;
    };

    return { budgets, loading, addBudget };
}
