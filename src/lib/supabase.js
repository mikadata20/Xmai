import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('🔍 Supabase Config Check:');
console.log('URL:', supabaseUrl);
console.log('Key exists:', !!supabaseAnonKey);
console.log('Key length:', supabaseAnonKey?.length);

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('❌ Missing Supabase environment variables!');
    console.error('URL:', supabaseUrl);
    console.error('Key:', supabaseAnonKey ? 'EXISTS' : 'MISSING');
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '', {
    auth: {
        persistSession: false,
        autoRefreshToken: false,
    },
});

// Test connection
supabase.from('targets').select('count').then(({ data, error }) => {
    if (error) {
        console.error('❌ Supabase connection test FAILED:', error);
    } else {
        console.log('✅ Supabase connection test SUCCESS:', data);
    }
});

// Helper function to handle Supabase errors
export const handleSupabaseError = (error) => {
    if (error) {
        console.error('Supabase error:', error);
        return error.message || 'An error occurred';
    }
    return null;
};
