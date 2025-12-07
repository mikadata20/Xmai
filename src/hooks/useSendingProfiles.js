import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export const useSendingProfiles = () => {
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProfiles = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('sending_profiles')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setProfiles(data || []);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching profiles:', err);
        } finally {
            setLoading(false);
        }
    };

    const createProfile = async (profileData) => {
        try {
            const { data, error } = await supabase
                .from('sending_profiles')
                .insert([profileData])
                .select()
                .single();

            if (error) throw error;
            await fetchProfiles();
            return { data, error: null };
        } catch (err) {
            return { data: null, error: err.message };
        }
    };

    const updateProfile = async (id, updates) => {
        try {
            const { data, error } = await supabase
                .from('sending_profiles')
                .update(updates)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            await fetchProfiles();
            return { data, error: null };
        } catch (err) {
            return { data: null, error: err.message };
        }
    };

    const deleteProfile = async (id) => {
        try {
            const { error } = await supabase
                .from('sending_profiles')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchProfiles();
            return { error: null };
        } catch (err) {
            return { error: err.message };
        }
    };

    useEffect(() => {
        fetchProfiles();
    }, []);

    return {
        profiles,
        loading,
        error,
        createProfile,
        updateProfile,
        deleteProfile,
        refetch: fetchProfiles
    };
};
