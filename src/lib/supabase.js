import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase Environment Variables! Check .env file and restart server.');
    alert('Critical Error: Supabase API keys are missing. Please restart your development server (npm run dev) to load the new .env settings.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
