import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export const useTemplates = () => {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchTemplates = async () => {
        try {
            console.log('🔄 Fetching templates...');
            setLoading(true);
            const { data, error } = await supabase
                .from('email_templates')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            console.log('✅ Templates fetched:', data?.length || 0);
            setTemplates(data || []);
        } catch (err) {
            setError(err.message);
            console.error('❌ Error fetching templates:', err);
        } finally {
            setLoading(false);
        }
    };

    const createTemplate = async (templateData) => {
        try {
            const { data, error } = await supabase
                .from('email_templates')
                .insert([templateData])
                .select()
                .single();

            if (error) throw error;
            await fetchTemplates();
            return { data, error: null };
        } catch (err) {
            return { data: null, error: err.message };
        }
    };

    const updateTemplate = async (id, updates) => {
        try {
            const { data, error } = await supabase
                .from('email_templates')
                .update(updates)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            await fetchTemplates();
            return { data, error: null };
        } catch (err) {
            return { data: null, error: err.message };
        }
    };

    const deleteTemplate = async (id) => {
        try {
            const { error } = await supabase
                .from('email_templates')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchTemplates();
            return { error: null };
        } catch (err) {
            return { error: err.message };
        }
    };

    useEffect(() => {
        fetchTemplates();
    }, []);

    return {
        templates,
        loading,
        error,
        createTemplate,
        updateTemplate,
        deleteTemplate,
        refetch: fetchTemplates
    };
};
