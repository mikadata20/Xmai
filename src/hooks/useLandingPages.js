import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export const useLandingPages = () => {
    const [pages, setPages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchPages = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('landing_pages')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setPages(data || []);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching landing pages:', err);
        } finally {
            setLoading(false);
        }
    };

    const createPage = async (pageData) => {
        try {
            const { data, error } = await supabase
                .from('landing_pages')
                .insert([pageData])
                .select()
                .single();

            if (error) throw error;
            await fetchPages();
            return { data, error: null };
        } catch (err) {
            return { data: null, error: err.message };
        }
    };

    const updatePage = async (id, updates) => {
        try {
            const { data, error } = await supabase
                .from('landing_pages')
                .update(updates)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            await fetchPages();
            return { data, error: null };
        } catch (err) {
            return { data: null, error: err.message };
        }
    };

    const deletePage = async (id) => {
        try {
            const { error } = await supabase
                .from('landing_pages')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchPages();
            return { error: null };
        } catch (err) {
            return { error: err.message };
        }
    };

    useEffect(() => {
        fetchPages();
    }, []);

    return {
        pages,
        loading,
        error,
        createPage,
        updatePage,
        deletePage,
        refetch: fetchPages
    };
};
