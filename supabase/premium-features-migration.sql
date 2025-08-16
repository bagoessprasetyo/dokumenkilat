-- Migration to add premium features and subscription system
-- Run this after the initial schema.sql

-- Add premium features columns to profiles table
ALTER TABLE profiles 
  ADD COLUMN IF NOT EXISTS subscription_tier text DEFAULT 'free' 
    CHECK (subscription_tier IN ('free', 'premium', 'enterprise')),
  ADD COLUMN IF NOT EXISTS invoice_style_preference text DEFAULT 'classic' 
    CHECK (invoice_style_preference IN ('classic', 'modern', 'elegant', 'minimal', 'corporate')),
  ADD COLUMN IF NOT EXISTS premium_features jsonb DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS subscription_expires_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS subscription_started_at timestamp with time zone;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS profiles_subscription_tier_idx ON profiles(subscription_tier);
CREATE INDEX IF NOT EXISTS profiles_subscription_expires_at_idx ON profiles(subscription_expires_at);

-- Function to check if user has premium features
CREATE OR REPLACE FUNCTION has_premium_access(user_id uuid)
RETURNS boolean AS $$
DECLARE
  user_tier text;
  expires_at timestamp with time zone;
BEGIN
  SELECT subscription_tier, subscription_expires_at 
  INTO user_tier, expires_at
  FROM profiles 
  WHERE id = user_id;
  
  -- Free tier always returns false
  IF user_tier = 'free' THEN
    RETURN false;
  END IF;
  
  -- Premium/Enterprise without expiration date (lifetime)
  IF expires_at IS NULL THEN
    RETURN true;
  END IF;
  
  -- Check if subscription is still valid
  RETURN expires_at > NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get available templates for user
CREATE OR REPLACE FUNCTION get_available_templates(user_id uuid)
RETURNS text[] AS $$
DECLARE
  has_premium boolean;
BEGIN
  SELECT has_premium_access(user_id) INTO has_premium;
  
  IF has_premium THEN
    -- Premium users get all templates
    RETURN ARRAY['classic', 'modern', 'elegant', 'minimal', 'corporate'];
  ELSE
    -- Free users only get classic template
    RETURN ARRAY['classic'];
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create template configurations table
CREATE TABLE IF NOT EXISTS invoice_templates (
  id text PRIMARY KEY,
  name text NOT NULL,
  description text,
  preview_image_url text,
  is_premium boolean DEFAULT false,
  color_scheme jsonb DEFAULT '{}',
  layout_config jsonb DEFAULT '{}',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insert default template configurations
INSERT INTO invoice_templates (id, name, description, is_premium, color_scheme, layout_config) 
VALUES 
  ('classic', 'Classic Indonesian', 'Traditional Indonesian business styling with navy, gold, and green colors', false, 
   '{"primary": "#1e3a8a", "secondary": "#d97706", "accent": "#059669", "text": "#1f2937"}',
   '{"header_style": "traditional", "table_style": "bordered", "footer_style": "centered"}'),
  
  ('modern', 'Modern Minimalist', 'Clean, contemporary design with geometric elements', true,
   '{"primary": "#1e3a8a", "secondary": "#6b7280", "accent": "#3b82f6", "text": "#111827"}',
   '{"header_style": "minimal", "table_style": "clean", "footer_style": "minimal"}'),
   
  ('elegant', 'Elegant Corporate', 'Sophisticated business styling with premium gold accents', true,
   '{"primary": "#1e3a8a", "secondary": "#f59e0b", "accent": "#8b5cf6", "text": "#1f2937"}',
   '{"header_style": "executive", "table_style": "premium", "footer_style": "elegant"}'),
   
  ('minimal', 'Startup Fresh', 'Vibrant and modern layout with Indonesian flag-inspired colors', true,
   '{"primary": "#dc2626", "secondary": "#ffffff", "accent": "#1e3a8a", "text": "#1f2937"}',
   '{"header_style": "startup", "table_style": "modern", "footer_style": "compact"}'),
   
  ('corporate', 'Enterprise Professional', 'Corporate-grade template with advanced layouts', true,
   '{"primary": "#374151", "secondary": "#1e3a8a", "accent": "#059669", "text": "#111827"}',
   '{"header_style": "corporate", "table_style": "enterprise", "footer_style": "professional"}')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  is_premium = EXCLUDED.is_premium,
  color_scheme = EXCLUDED.color_scheme,
  layout_config = EXCLUDED.layout_config,
  updated_at = timezone('utc'::text, now());

-- Create template usage analytics table (optional)
CREATE TABLE IF NOT EXISTS template_usage (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  template_id text REFERENCES invoice_templates(id) NOT NULL,
  invoice_id bigint REFERENCES invoices(id),
  used_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Add indexes for analytics
CREATE INDEX IF NOT EXISTS template_usage_user_id_idx ON template_usage(user_id);
CREATE INDEX IF NOT EXISTS template_usage_template_id_idx ON template_usage(template_id);
CREATE INDEX IF NOT EXISTS template_usage_used_at_idx ON template_usage(used_at);

-- Update profiles table trigger for updated_at
CREATE TRIGGER update_invoice_templates_updated_at 
  BEFORE UPDATE ON invoice_templates
  FOR EACH ROW 
  EXECUTE PROCEDURE update_updated_at_column();

-- Set up some test premium users (for development)
-- Uncomment the line below and replace with actual user IDs for testing
-- UPDATE profiles SET subscription_tier = 'premium', subscription_started_at = NOW() WHERE id = 'your-user-id-here';