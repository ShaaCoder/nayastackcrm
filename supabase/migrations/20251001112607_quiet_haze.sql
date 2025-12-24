/*
  # Insert Sample Data for SaaS Platform

  This script populates the database with sample data for testing:
  - Subscription plans
  - Sample organizations
  - Sample users and memberships
  - Updated existing data with organization references
*/

-- Insert subscription plans
INSERT INTO subscription_plans (name, slug, description, price_monthly, price_yearly, features, limits) VALUES
(
  'Starter',
  'starter',
  'Perfect for small businesses getting started with CRM',
  29.00,
  290.00,
  '{"dashboard": true, "accounts": true, "contacts": true, "leads": true, "basic_reporting": true}',
  '{"accounts": 100, "contacts": 500, "leads": 200, "users": 3, "storage_gb": 1}'
),
(
  'Professional',
  'professional',
  'Advanced features for growing businesses',
  79.00,
  790.00,
  '{"dashboard": true, "accounts": true, "contacts": true, "leads": true, "opportunities": true, "activities": true, "invoices": true, "advanced_reporting": true, "api_access": true}',
  '{"accounts": 1000, "contacts": 5000, "leads": 2000, "opportunities": 500, "users": 10, "storage_gb": 10}'
),
(
  'Enterprise',
  'enterprise',
  'Full-featured solution for large organizations',
  199.00,
  1990.00,
  '{"dashboard": true, "accounts": true, "contacts": true, "leads": true, "opportunities": true, "activities": true, "invoices": true, "advanced_reporting": true, "api_access": true, "custom_fields": true, "integrations": true, "priority_support": true}',
  '{"accounts": -1, "contacts": -1, "leads": -1, "opportunities": -1, "users": -1, "storage_gb": 100}'
);

-- Insert sample organizations
INSERT INTO organizations (id, name, slug, domain, subscription_status) VALUES
(
  '550e8400-e29b-41d4-a716-446655440001',
  'Acme Corporation',
  'acme-corp',
  'acme.com',
  'active'
),
(
  '550e8400-e29b-41d4-a716-446655440002',
  'TechStart Solutions',
  'techstart',
  'techstart.io',
  'trial'
),
(
  '550e8400-e29b-41d4-a716-446655440003',
  'Global Enterprises',
  'global-ent',
  'globalent.com',
  'active'
);

-- Insert sample subscriptions
INSERT INTO subscriptions (organization_id, plan_id, status, billing_cycle, current_period_end) VALUES
(
  '550e8400-e29b-41d4-a716-446655440001',
  (SELECT id FROM subscription_plans WHERE slug = 'professional'),
  'active',
  'monthly',
  now() + interval '1 month'
),
(
  '550e8400-e29b-41d4-a716-446655440003',
  (SELECT id FROM subscription_plans WHERE slug = 'enterprise'),
  'active',
  'yearly',
  now() + interval '1 year'
);

-- Update existing data with organization references
UPDATE accounts SET organization_id = '550e8400-e29b-41d4-a716-446655440001' WHERE organization_id IS NULL;
UPDATE contacts SET organization_id = '550e8400-e29b-41d4-a716-446655440001' WHERE organization_id IS NULL;
UPDATE leads SET organization_id = '550e8400-e29b-41d4-a716-446655440001' WHERE organization_id IS NULL;
UPDATE opportunities SET organization_id = '550e8400-e29b-41d4-a716-446655440001' WHERE organization_id IS NULL;
UPDATE activities SET organization_id = '550e8400-e29b-41d4-a716-446655440001' WHERE organization_id IS NULL;
UPDATE invoices SET organization_id = '550e8400-e29b-41d4-a716-446655440001' WHERE organization_id IS NULL;
UPDATE invoice_items SET organization_id = '550e8400-e29b-41d4-a716-446655440001' WHERE organization_id IS NULL;

-- Insert sample usage tracking
INSERT INTO usage_tracking (organization_id, feature, usage_count) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'accounts', 25),
('550e8400-e29b-41d4-a716-446655440001', 'contacts', 150),
('550e8400-e29b-41d4-a716-446655440001', 'leads', 75),
('550e8400-e29b-41d4-a716-446655440001', 'opportunities', 30),
('550e8400-e29b-41d4-a716-446655440002', 'accounts', 5),
('550e8400-e29b-41d4-a716-446655440002', 'contacts', 25),
('550e8400-e29b-41d4-a716-446655440002', 'leads', 15);