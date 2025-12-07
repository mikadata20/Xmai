-- Phishing Simulation Application Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create ENUM types
CREATE TYPE campaign_status AS ENUM ('draft', 'scheduled', 'running', 'completed');
CREATE TYPE event_type AS ENUM ('sent', 'opened', 'clicked', 'submitted');

-- Email Templates Table
CREATE TABLE email_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    html_content TEXT NOT NULL,
    text_content TEXT,
    attachments JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Landing Pages Table
CREATE TABLE landing_pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    html_content TEXT NOT NULL,
    capture_credentials BOOLEAN DEFAULT true,
    capture_passwords BOOLEAN DEFAULT true,
    redirect_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sending Profiles Table
CREATE TABLE sending_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    smtp_host TEXT NOT NULL,
    smtp_port INTEGER NOT NULL DEFAULT 587,
    smtp_username TEXT NOT NULL,
    smtp_password TEXT NOT NULL, -- In production, encrypt this
    from_address TEXT NOT NULL,
    use_tls BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Target Groups Table
CREATE TABLE target_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Targets Table
CREATE TABLE targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    group_id UUID REFERENCES target_groups(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    first_name TEXT,
    last_name TEXT,
    position TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Campaigns Table
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    status campaign_status DEFAULT 'draft',
    email_template_id UUID REFERENCES email_templates(id) ON DELETE SET NULL,
    landing_page_id UUID REFERENCES landing_pages(id) ON DELETE SET NULL,
    sending_profile_id UUID REFERENCES sending_profiles(id) ON DELETE SET NULL,
    scheduled_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Campaign Targets Junction Table (tracks individual target progress)
CREATE TABLE campaign_targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    target_id UUID REFERENCES targets(id) ON DELETE CASCADE,
    tracking_token TEXT UNIQUE NOT NULL,
    email_sent BOOLEAN DEFAULT false,
    email_opened BOOLEAN DEFAULT false,
    link_clicked BOOLEAN DEFAULT false,
    credentials_submitted BOOLEAN DEFAULT false,
    sent_at TIMESTAMP WITH TIME ZONE,
    opened_at TIMESTAMP WITH TIME ZONE,
    clicked_at TIMESTAMP WITH TIME ZONE,
    submitted_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(campaign_id, target_id)
);

-- Campaign Events Table (detailed event log)
CREATE TABLE campaign_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    target_id UUID REFERENCES targets(id) ON DELETE CASCADE,
    event_type event_type NOT NULL,
    event_data JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Captured Credentials Table
CREATE TABLE captured_credentials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    target_id UUID REFERENCES targets(id) ON DELETE CASCADE,
    username TEXT,
    password TEXT, -- In production, encrypt this
    additional_data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_targets_group_id ON targets(group_id);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaign_targets_campaign_id ON campaign_targets(campaign_id);
CREATE INDEX idx_campaign_targets_tracking_token ON campaign_targets(tracking_token);
CREATE INDEX idx_campaign_events_campaign_id ON campaign_events(campaign_id);
CREATE INDEX idx_campaign_events_created_at ON campaign_events(created_at DESC);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers to update updated_at automatically
CREATE TRIGGER update_email_templates_updated_at BEFORE UPDATE ON email_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_landing_pages_updated_at BEFORE UPDATE ON landing_pages
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sending_profiles_updated_at BEFORE UPDATE ON sending_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_target_groups_updated_at BEFORE UPDATE ON target_groups
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON campaigns
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS) - Configure based on your auth requirements
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE landing_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE sending_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE target_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE captured_credentials ENABLE ROW LEVEL SECURITY;

-- Create policies (allowing all operations for authenticated users - adjust as needed)
CREATE POLICY "Allow all for authenticated users" ON email_templates FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated users" ON landing_pages FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated users" ON sending_profiles FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated users" ON target_groups FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated users" ON targets FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated users" ON campaigns FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated users" ON campaign_targets FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated users" ON campaign_events FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated users" ON captured_credentials FOR ALL USING (true);

-- Insert some sample data for testing
INSERT INTO email_templates (name, subject, html_content, text_content) VALUES
('Office 365 Password Reset', 'Action Required: Reset Your Password', 
 '<html><body><h2>Password Reset Required</h2><p>Dear {{.FirstName}},</p><p>We have detected unusual activity on your account. Please reset your password immediately by clicking the link below:</p><p><a href="{{.URL}}">Reset Password Now</a></p><p>This link will expire in 24 hours.</p><p>Best regards,<br>IT Security Team</p></body></html>',
 'Password Reset Required\n\nDear {{.FirstName}},\n\nWe have detected unusual activity on your account. Please reset your password immediately: {{.URL}}\n\nBest regards,\nIT Security Team');

INSERT INTO landing_pages (name, html_content, capture_credentials, redirect_url) VALUES
('Fake Office 365 Login', 
 '<!DOCTYPE html><html><head><title>Microsoft Office 365</title><style>body{font-family:Arial,sans-serif;background:#f3f3f3;display:flex;justify-content:center;align-items:center;height:100vh;margin:0}.login-box{background:white;padding:40px;border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,0.1);width:400px}h2{color:#0078d4;margin-bottom:20px}input{width:100%;padding:12px;margin:10px 0;border:1px solid #ccc;border-radius:4px;box-sizing:border-box}button{width:100%;padding:12px;background:#0078d4;color:white;border:none;border-radius:4px;cursor:pointer;font-size:16px}button:hover{background:#005a9e}</style></head><body><div class="login-box"><h2>Sign in to Office 365</h2><form id="loginForm"><input type="email" name="username" placeholder="Email" required><input type="password" name="password" placeholder="Password" required><button type="submit">Sign in</button></form></div></body></html>',
 true, 'https://office.com');

INSERT INTO target_groups (name, description) VALUES
('IT Department', 'Information Technology staff members'),
('Marketing Team', 'Marketing and communications team');

INSERT INTO targets (group_id, email, first_name, last_name, position) VALUES
((SELECT id FROM target_groups WHERE name = 'IT Department'), 'john.doe@example.com', 'John', 'Doe', 'System Administrator'),
((SELECT id FROM target_groups WHERE name = 'IT Department'), 'jane.smith@example.com', 'Jane', 'Smith', 'Network Engineer'),
((SELECT id FROM target_groups WHERE name = 'Marketing Team'), 'bob.wilson@example.com', 'Bob', 'Wilson', 'Marketing Manager');

INSERT INTO sending_profiles (name, smtp_host, smtp_port, smtp_username, smtp_password, from_address) VALUES
('Gmail SMTP', 'smtp.gmail.com', 587, 'your-email@gmail.com', 'your-app-password', 'noreply@company.com');
