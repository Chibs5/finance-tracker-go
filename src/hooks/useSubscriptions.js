import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export function useSubscriptions() {
    const { user } = useAuth();
    const [subscriptions, setSubscriptions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchSubs = async () => {
            try {
                const { data, error } = await supabase
                    .from('subscriptions')
                    .select('*');
                if (error) throw error;
                setSubscriptions(data);
            } catch (error) { console.error(error); } finally { setLoading(false); }
        };
        fetchSubs();
    }, [user]);

    const addSubscription = async (subData) => {
        const { data, error } = await supabase.from('subscriptions').insert([{ ...subData, user_id: user.id }]).select();
        if (error) throw error;
        setSubscriptions(prev => [...prev, ...data]);
        return data;
    };

    return { subscriptions, loading, addSubscription };
}
