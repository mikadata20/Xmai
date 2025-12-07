import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export const useTargets = () => {
    const [groups, setGroups] = useState([]);
    const [targets, setTargets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchGroups = async () => {
        try {
            console.log('🔄 Fetching groups...');
            const { data, error } = await supabase
                .from('target_groups')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            console.log('✅ Groups fetched:', data?.length || 0);
            setGroups(data || []);
        } catch (err) {
            console.error('❌ Error fetching groups:', err);
        }
    };

    const fetchTargets = async () => {
        try {
            console.log('🔄 Fetching targets...');
            setLoading(true);
            const { data, error } = await supabase
                .from('targets')
                .select(`
          *,
          group:target_groups(name)
        `)
                .order('created_at', { ascending: false });

            if (error) throw error;
            console.log('✅ Targets fetched:', data?.length || 0);
            setTargets(data || []);
        } catch (err) {
            setError(err.message);
            console.error('❌ Error fetching targets:', err);
        } finally {
            setLoading(false);
        }
    };

    const createGroup = async (groupData) => {
        try {
            const { data, error } = await supabase
                .from('target_groups')
                .insert([groupData])
                .select()
                .single();

            if (error) throw error;
            await fetchGroups();
            return { data, error: null };
        } catch (err) {
            return { data: null, error: err.message };
        }
    };

    const createTarget = async (targetData) => {
        try {
            const { data, error } = await supabase
                .from('targets')
                .insert([targetData])
                .select()
                .single();

            if (error) throw error;
            await fetchTargets();
            return { data, error: null };
        } catch (err) {
            return { data: null, error: err.message };
        }
    };

    const deleteTarget = async (id) => {
        try {
            const { error } = await supabase
                .from('targets')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchTargets();
            return { error: null };
        } catch (err) {
            return { error: err.message };
        }
    };

    useEffect(() => {
        fetchGroups();
        fetchTargets();
    }, []);

    return {
        groups,
        targets,
        loading,
        error,
        createGroup,
        createTarget,
        deleteTarget,
        refetchGroups: fetchGroups,
        refetchTargets: fetchTargets
    };
};
