import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export const useCampaigns = () => {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCampaigns = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('campaigns')
                .select(`
          *,
          email_template:email_templates(name),
          landing_page:landing_pages(name),
          sending_profile:sending_profiles(name)
        `)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setCampaigns(data || []);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching campaigns:', err);
        } finally {
            setLoading(false);
        }
    };

    const createCampaign = async (campaignData) => {
        try {
            const { data, error } = await supabase
                .from('campaigns')
                .insert([campaignData])
                .select()
                .single();

            if (error) throw error;
            await fetchCampaigns();
            return { data, error: null };
        } catch (err) {
            return { data: null, error: err.message };
        }
    };

    const updateCampaign = async (id, updates) => {
        try {
            const { data, error } = await supabase
                .from('campaigns')
                .update(updates)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            await fetchCampaigns();
            return { data, error: null };
        } catch (err) {
            return { data: null, error: err.message };
        }
    };

    const deleteCampaign = async (id) => {
        try {
            const { error } = await supabase
                .from('campaigns')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchCampaigns();
            return { error: null };
        } catch (err) {
            return { error: err.message };
        }
    };

    const getCampaignStats = async (campaignId) => {
        try {
            const { data, error } = await supabase
                .from('campaign_targets')
                .select('*')
                .eq('campaign_id', campaignId);

            if (error) throw error;

            const stats = {
                total: data.length,
                sent: data.filter(t => t.email_sent).length,
                opened: data.filter(t => t.email_opened).length,
                clicked: data.filter(t => t.link_clicked).length,
                submitted: data.filter(t => t.credentials_submitted).length,
            };

            return { data: stats, error: null };
        } catch (err) {
            return { data: null, error: err.message };
        }
    };

    useEffect(() => {
        console.log('🔄 Fetching campaigns...');
        fetchCampaigns();
    }, []);

    return {
        campaigns,
        loading,
        error,
        createCampaign,
        updateCampaign,
        deleteCampaign,
        getCampaignStats,
        refetch: fetchCampaigns
    };
};
