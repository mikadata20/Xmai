import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export const useCampaignAnalytics = (campaignId) => {
    const [campaign, setCampaign] = useState(null);
    const [targets, setTargets] = useState([]);
    const [events, setEvents] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        sent: 0,
        opened: 0,
        clicked: 0,
        submitted: 0
    });
    const [loading, setLoading] = useState(true);

    const fetchCampaignData = async () => {
        try {
            setLoading(true);

            // Fetch campaign details
            const { data: campaignData, error: campaignError } = await supabase
                .from('campaigns')
                .select(`
          *,
          email_template:email_templates(name, subject),
          landing_page:landing_pages(name),
          sending_profile:sending_profiles(name)
        `)
                .eq('id', campaignId)
                .single();

            if (campaignError) throw campaignError;
            setCampaign(campaignData);

            // Fetch campaign targets
            const { data: targetsData, error: targetsError } = await supabase
                .from('campaign_targets')
                .select(`
          *,
          target:targets(email, first_name, last_name, position)
        `)
                .eq('campaign_id', campaignId);

            if (targetsError) throw targetsError;
            setTargets(targetsData || []);

            // Fetch campaign events
            const { data: eventsData, error: eventsError } = await supabase
                .from('campaign_events')
                .select('*')
                .eq('campaign_id', campaignId)
                .order('created_at', { ascending: false });

            if (eventsError) throw eventsError;
            setEvents(eventsData || []);

            // Calculate stats
            const totalTargets = targetsData?.length || 0;
            const sentCount = targetsData?.filter(t => t.email_sent).length || 0;
            const openedCount = targetsData?.filter(t => t.email_opened).length || 0;
            const clickedCount = targetsData?.filter(t => t.link_clicked).length || 0;
            const submittedCount = targetsData?.filter(t => t.credentials_submitted).length || 0;

            setStats({
                total: totalTargets,
                sent: sentCount,
                opened: openedCount,
                clicked: clickedCount,
                submitted: submittedCount
            });
        } catch (error) {
            console.error('Error fetching campaign analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (campaignId) {
            fetchCampaignData();
        }
    }, [campaignId]);

    return {
        campaign,
        targets,
        events,
        stats,
        loading,
        refetch: fetchCampaignData
    };
};
