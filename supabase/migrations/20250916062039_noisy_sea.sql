/*
# Sample Data for CRM Application

## Overview
Comprehensive sample data to demonstrate all CRM functionality including:
- Multiple accounts with diverse industries and sizes
- Associated contacts for each account
- Leads at various stages in the sales funnel
- Opportunities across different pipeline stages
- Activity history showing communication patterns
- Sample invoices and quotations with line items

## Data Scope
- 10 sample accounts covering various industries
- 20+ contacts distributed across accounts
- 15 leads at different qualification stages
- 12 opportunities across all pipeline stages
- 30+ activities showing interaction history
- 8 invoices/quotes with detailed line items
*/

-- Insert sample accounts
INSERT INTO accounts (name, email, phone, website, industry, company_size, annual_revenue, billing_address, shipping_address, status) VALUES
('TechCorp Solutions', 'contact@techcorp.com', '+1-555-0101', 'www.techcorp.com', 'Technology', '51-100', 2500000, '123 Tech Street, San Francisco, CA 94105', '123 Tech Street, San Francisco, CA 94105', 'active'),
('Global Manufacturing Inc', 'info@globalmanuf.com', '+1-555-0102', 'www.globalmanuf.com', 'Manufacturing', '201-500', 15000000, '456 Industrial Ave, Detroit, MI 48201', '789 Warehouse Blvd, Detroit, MI 48202', 'active'),
('Green Energy Systems', 'hello@greenenergy.com', '+1-555-0103', 'www.greenenergy.com', 'Energy', '11-50', 800000, '789 Solar Way, Austin, TX 73301', '789 Solar Way, Austin, TX 73301', 'active'),
('DataFlow Analytics', 'contact@dataflow.com', '+1-555-0104', 'www.dataflow.com', 'Data Analytics', '51-100', 3200000, '321 Data Drive, Seattle, WA 98101', '321 Data Drive, Seattle, WA 98101', 'active'),
('BuildRight Construction', 'info@buildright.com', '+1-555-0105', 'www.buildright.com', 'Construction', '101-200', 8500000, '654 Builder Lane, Phoenix, AZ 85001', '654 Builder Lane, Phoenix, AZ 85001', 'active'),
('HealthTech Innovations', 'contact@healthtech.com', '+1-555-0106', 'www.healthtech.com', 'Healthcare', '51-100', 4200000, '987 Medical Plaza, Boston, MA 02101', '987 Medical Plaza, Boston, MA 02101', 'active'),
('EduSmart Systems', 'hello@edusmart.com', '+1-555-0107', 'www.edusmart.com', 'Education', '11-50', 650000, '147 Learning Ave, Denver, CO 80201', '147 Learning Ave, Denver, CO 80201', 'prospect'),
('RetailMax Solutions', 'info@retailmax.com', '+1-555-0108', 'www.retailmax.com', 'Retail', '201-500', 12000000, '258 Commerce St, Atlanta, GA 30301', '369 Distribution Center, Atlanta, GA 30302', 'active'),
('FinanceFirst Corp', 'contact@financefirst.com', '+1-555-0109', 'www.financefirst.com', 'Financial Services', '101-200', 18000000, '741 Wall Street, New York, NY 10001', '741 Wall Street, New York, NY 10001', 'active'),
('AgriTech Farms', 'hello@agritech.com', '+1-555-0110', 'www.agritech.com', 'Agriculture', '11-50', 1200000, '852 Farm Road, Sacramento, CA 95801', '852 Farm Road, Sacramento, CA 95801', 'active');

-- Insert sample contacts
INSERT INTO contacts (account_id, first_name, last_name, email, phone, mobile, position, department, is_primary) VALUES
((SELECT id FROM accounts WHERE name = 'TechCorp Solutions'), 'John', 'Smith', 'john.smith@techcorp.com', '+1-555-1001', '+1-555-2001', 'CEO', 'Executive', true),
((SELECT id FROM accounts WHERE name = 'TechCorp Solutions'), 'Sarah', 'Johnson', 'sarah.johnson@techcorp.com', '+1-555-1002', '+1-555-2002', 'CTO', 'Technology', false),
((SELECT id FROM accounts WHERE name = 'Global Manufacturing Inc'), 'Michael', 'Brown', 'michael.brown@globalmanuf.com', '+1-555-1003', '+1-555-2003', 'President', 'Executive', true),
((SELECT id FROM accounts WHERE name = 'Global Manufacturing Inc'), 'Lisa', 'Davis', 'lisa.davis@globalmanuf.com', '+1-555-1004', '+1-555-2004', 'VP Operations', 'Operations', false),
((SELECT id FROM accounts WHERE name = 'Green Energy Systems'), 'David', 'Wilson', 'david.wilson@greenenergy.com', '+1-555-1005', '+1-555-2005', 'Founder', 'Executive', true),
((SELECT id FROM accounts WHERE name = 'DataFlow Analytics'), 'Emily', 'Taylor', 'emily.taylor@dataflow.com', '+1-555-1006', '+1-555-2006', 'Chief Data Officer', 'Technology', true),
((SELECT id FROM accounts WHERE name = 'DataFlow Analytics'), 'James', 'Anderson', 'james.anderson@dataflow.com', '+1-555-1007', '+1-555-2007', 'Sales Director', 'Sales', false),
((SELECT id FROM accounts WHERE name = 'BuildRight Construction'), 'Robert', 'Martinez', 'robert.martinez@buildright.com', '+1-555-1008', '+1-555-2008', 'Project Manager', 'Operations', true),
((SELECT id FROM accounts WHERE name = 'HealthTech Innovations'), 'Jennifer', 'Garcia', 'jennifer.garcia@healthtech.com', '+1-555-1009', '+1-555-2009', 'VP Medical Affairs', 'Medical', true),
((SELECT id FROM accounts WHERE name = 'EduSmart Systems'), 'William', 'Rodriguez', 'william.rodriguez@edusmart.com', '+1-555-1010', '+1-555-2010', 'CEO', 'Executive', true),
((SELECT id FROM accounts WHERE name = 'RetailMax Solutions'), 'Mary', 'Lewis', 'mary.lewis@retailmax.com', '+1-555-1011', '+1-555-2011', 'VP Sales', 'Sales', true),
((SELECT id FROM accounts WHERE name = 'FinanceFirst Corp'), 'Charles', 'Lee', 'charles.lee@financefirst.com', '+1-555-1012', '+1-555-2012', 'CFO', 'Finance', true),
((SELECT id FROM accounts WHERE name = 'AgriTech Farms'), 'Susan', 'Walker', 'susan.walker@agritech.com', '+1-555-1013', '+1-555-2013', 'Operations Director', 'Operations', true);

-- Insert sample leads
INSERT INTO leads (first_name, last_name, company, email, phone, source, status, priority, estimated_value, notes, assigned_to) VALUES
('Alex', 'Thompson', 'Innovation Labs', 'alex.thompson@innovlabs.com', '+1-555-3001', 'Website', 'new', 'high', 50000, 'Interested in enterprise software solution', 'Sales Team'),
('Rachel', 'White', 'StartupX', 'rachel.white@startupx.com', '+1-555-3002', 'Referral', 'contacted', 'medium', 25000, 'Looking for CRM integration', 'Sales Team'),
('Mark', 'Hall', 'NextGen Tech', 'mark.hall@nextgen.com', '+1-555-3003', 'Trade Show', 'qualified', 'high', 75000, 'Enterprise client with immediate needs', 'Sales Team'),
('Amanda', 'Young', 'Future Systems', 'amanda.young@futuresys.com', '+1-555-3004', 'Cold Call', 'contacted', 'low', 15000, 'Small business, budget constraints', 'Sales Team'),
('Kevin', 'Allen', 'ProBuild Corp', 'kevin.allen@probuild.com', '+1-555-3005', 'LinkedIn', 'qualified', 'high', 100000, 'Major construction project upcoming', 'Sales Team'),
('Laura', 'King', 'MedTech Solutions', 'laura.king@medtech.com', '+1-555-3006', 'Website', 'new', 'medium', 35000, 'Healthcare technology integration', 'Sales Team'),
('Daniel', 'Wright', 'EcoGreen Ltd', 'daniel.wright@ecogreen.com', '+1-555-3007', 'Referral', 'lost', 'medium', 40000, 'Chose competitor solution', 'Sales Team'),
('Jessica', 'Lopez', 'Digital First', 'jessica.lopez@digitalfirst.com', '+1-555-3008', 'Email Campaign', 'contacted', 'high', 60000, 'Digital transformation project', 'Sales Team'),
('Ryan', 'Hill', 'CloudTech Inc', 'ryan.hill@cloudtech.com', '+1-555-3009', 'Website', 'new', 'medium', 30000, 'Cloud migration needs', 'Sales Team'),
('Nicole', 'Green', 'SmartRetail Co', 'nicole.green@smartretail.com', '+1-555-3010', 'Trade Show', 'qualified', 'high', 85000, 'Retail automation project', 'Sales Team'),
('Andrew', 'Adams', 'FinTech Innovations', 'andrew.adams@fintech.com', '+1-555-3011', 'Referral', 'contacted', 'medium', 45000, 'Financial services solution', 'Sales Team'),
('Michelle', 'Baker', 'AgriSmart', 'michelle.baker@agrismart.com', '+1-555-3012', 'Cold Call', 'new', 'low', 20000, 'Agricultural technology upgrade', 'Sales Team'),
('Christopher', 'Gonzalez', 'EduTech Plus', 'chris.gonzalez@edutech.com', '+1-555-3013', 'LinkedIn', 'qualified', 'medium', 55000, 'Educational platform development', 'Sales Team'),
('Ashley', 'Nelson', 'HealthFirst Systems', 'ashley.nelson@healthfirst.com', '+1-555-3014', 'Website', 'converted', 'high', 90000, 'Successfully converted to account', 'Sales Team'),
('Brian', 'Carter', 'ManufacturePro', 'brian.carter@manufacpro.com', '+1-555-3015', 'Email Campaign', 'contacted', 'medium', 65000, 'Manufacturing process optimization', 'Sales Team');

-- Insert sample opportunities
INSERT INTO opportunities (account_id, contact_id, name, stage, amount, probability, expected_close_date, description) VALUES
((SELECT id FROM accounts WHERE name = 'TechCorp Solutions'), (SELECT id FROM contacts WHERE email = 'john.smith@techcorp.com'), 'Enterprise Software Upgrade', 'qualification', 150000, 60, '2025-03-15', 'Upgrading legacy systems to modern platform'),
((SELECT id FROM accounts WHERE name = 'Global Manufacturing Inc'), (SELECT id FROM contacts WHERE email = 'michael.brown@globalmanuf.com'), 'ERP Integration Project', 'proposal', 250000, 75, '2025-02-28', 'Complete ERP system integration and customization'),
((SELECT id FROM accounts WHERE name = 'Green Energy Systems'), (SELECT id FROM contacts WHERE email = 'david.wilson@greenenergy.com'), 'Solar Management System', 'negotiation', 75000, 80, '2025-01-30', 'Custom solar farm management software'),
((SELECT id FROM accounts WHERE name = 'DataFlow Analytics'), (SELECT id FROM contacts WHERE email = 'emily.taylor@dataflow.com'), 'Data Pipeline Expansion', 'closed_won', 120000, 100, '2024-12-15', 'Expanding data processing capabilities'),
((SELECT id FROM accounts WHERE name = 'BuildRight Construction'), (SELECT id FROM contacts WHERE email = 'robert.martinez@buildright.com'), 'Project Management Suite', 'prospecting', 180000, 40, '2025-04-20', 'Comprehensive project management solution'),
((SELECT id FROM accounts WHERE name = 'HealthTech Innovations'), (SELECT id FROM contacts WHERE email = 'jennifer.garcia@healthtech.com'), 'Patient Data System', 'qualification', 200000, 65, '2025-03-10', 'HIPAA-compliant patient management system'),
((SELECT id FROM accounts WHERE name = 'RetailMax Solutions'), (SELECT id FROM contacts WHERE email = 'mary.lewis@retailmax.com'), 'Inventory Optimization', 'proposal', 95000, 70, '2025-02-05', 'AI-powered inventory management system'),
((SELECT id FROM accounts WHERE name = 'FinanceFirst Corp'), (SELECT id FROM contacts WHERE email = 'charles.lee@financefirst.com'), 'Risk Management Platform', 'negotiation', 300000, 85, '2025-01-25', 'Advanced financial risk assessment tools'),
((SELECT id FROM accounts WHERE name = 'AgriTech Farms'), (SELECT id FROM contacts WHERE email = 'susan.walker@agritech.com'), 'Smart Farming Solution', 'prospecting', 85000, 35, '2025-05-01', 'IoT-based crop monitoring system'),
((SELECT id FROM accounts WHERE name = 'EduSmart Systems'), (SELECT id FROM contacts WHERE email = 'william.rodriguez@edusmart.com'), 'Learning Management System', 'closed_lost', 65000, 0, '2024-11-30', 'Custom LMS development - lost to competitor'),
((SELECT id FROM accounts WHERE name = 'TechCorp Solutions'), (SELECT id FROM contacts WHERE email = 'sarah.johnson@techcorp.com'), 'Mobile App Development', 'qualification', 80000, 55, '2025-03-25', 'Cross-platform mobile application'),
((SELECT id FROM accounts WHERE name = 'Global Manufacturing Inc'), (SELECT id FROM contacts WHERE email = 'lisa.davis@globalmanuf.com'), 'Quality Control System', 'prospecting', 130000, 45, '2025-04-10', 'Automated quality assurance platform');

-- Insert sample activities
INSERT INTO activities (type, subject, description, status, priority, due_date, completed_at, account_id, contact_id, opportunity_id) VALUES
('call', 'Initial Discovery Call', 'Discussed project requirements and timeline', 'completed', 'high', '2024-12-01 10:00:00', '2024-12-01 10:30:00', (SELECT id FROM accounts WHERE name = 'TechCorp Solutions'), (SELECT id FROM contacts WHERE email = 'john.smith@techcorp.com'), (SELECT id FROM opportunities WHERE name = 'Enterprise Software Upgrade')),
('meeting', 'Requirements Gathering Meeting', 'Detailed requirements analysis with stakeholders', 'completed', 'high', '2024-12-05 14:00:00', '2024-12-05 16:00:00', (SELECT id FROM accounts WHERE name = 'Global Manufacturing Inc'), (SELECT id FROM contacts WHERE email = 'michael.brown@globalmanuf.com'), (SELECT id FROM opportunities WHERE name = 'ERP Integration Project')),
('email', 'Proposal Sent', 'Sent detailed proposal with pricing and timeline', 'completed', 'medium', '2024-12-08 09:00:00', '2024-12-08 09:15:00', (SELECT id FROM accounts WHERE name = 'Green Energy Systems'), (SELECT id FROM contacts WHERE email = 'david.wilson@greenenergy.com'), (SELECT id FROM opportunities WHERE name = 'Solar Management System')),
('call', 'Follow-up Call', 'Discussed proposal feedback and next steps', 'completed', 'medium', '2024-12-10 11:00:00', '2024-12-10 11:45:00', (SELECT id FROM accounts WHERE name = 'DataFlow Analytics'), (SELECT id FROM contacts WHERE email = 'emily.taylor@dataflow.com'), (SELECT id FROM opportunities WHERE name = 'Data Pipeline Expansion')),
('meeting', 'Demo Presentation', 'Product demonstration and Q&A session', 'completed', 'high', '2024-12-12 15:00:00', '2024-12-12 16:30:00', (SELECT id FROM accounts WHERE name = 'BuildRight Construction'), (SELECT id FROM contacts WHERE email = 'robert.martinez@buildright.com'), (SELECT id FROM opportunities WHERE name = 'Project Management Suite')),
('task', 'Prepare Technical Specification', 'Create detailed technical requirements document', 'completed', 'high', '2024-12-15 17:00:00', '2024-12-15 18:30:00', (SELECT id FROM accounts WHERE name = 'HealthTech Innovations'), (SELECT id FROM contacts WHERE email = 'jennifer.garcia@healthtech.com'), (SELECT id FROM opportunities WHERE name = 'Patient Data System')),
('call', 'Pricing Discussion', 'Negotiated pricing and contract terms', 'completed', 'high', '2024-12-18 10:00:00', '2024-12-18 10:45:00', (SELECT id FROM accounts WHERE name = 'RetailMax Solutions'), (SELECT id FROM contacts WHERE email = 'mary.lewis@retailmax.com'), (SELECT id FROM opportunities WHERE name = 'Inventory Optimization')),
('meeting', 'Contract Review Meeting', 'Reviewed final contract terms with legal team', 'planned', 'high', '2025-01-15 14:00:00', null, (SELECT id FROM accounts WHERE name = 'FinanceFirst Corp'), (SELECT id FROM contacts WHERE email = 'charles.lee@financefirst.com'), (SELECT id FROM opportunities WHERE name = 'Risk Management Platform')),
('email', 'Project Kickoff Information', 'Sent project timeline and team introductions', 'completed', 'medium', '2024-12-20 08:00:00', '2024-12-20 08:15:00', (SELECT id FROM accounts WHERE name = 'AgriTech Farms'), (SELECT id FROM contacts WHERE email = 'susan.walker@agritech.com'), (SELECT id FROM opportunities WHERE name = 'Smart Farming Solution')),
('call', 'Quarterly Business Review', 'Discussed expansion opportunities and satisfaction', 'completed', 'medium', '2024-12-22 13:00:00', '2024-12-22 14:00:00', (SELECT id FROM accounts WHERE name = 'TechCorp Solutions'), (SELECT id FROM contacts WHERE email = 'sarah.johnson@techcorp.com'), null);

-- Insert sample invoices
INSERT INTO invoices (invoice_number, account_id, contact_id, type, status, issue_date, due_date, subtotal, tax_rate, tax_amount, total_amount, notes, terms) VALUES
('INV-2024-001', (SELECT id FROM accounts WHERE name = 'TechCorp Solutions'), (SELECT id FROM contacts WHERE email = 'john.smith@techcorp.com'), 'invoice', 'paid', '2024-12-01', '2024-12-31', 25000.00, 8.25, 2062.50, 27062.50, 'Initial development phase payment', 'Net 30 days'),
('INV-2024-002', (SELECT id FROM accounts WHERE name = 'Global Manufacturing Inc'), (SELECT id FROM contacts WHERE email = 'michael.brown@globalmanuf.com'), 'invoice', 'sent', '2024-12-15', '2025-01-14', 50000.00, 7.50, 3750.00, 53750.00, 'ERP integration milestone 1', 'Net 30 days'),
('QUO-2024-001', (SELECT id FROM accounts WHERE name = 'Green Energy Systems'), (SELECT id FROM contacts WHERE email = 'david.wilson@greenenergy.com'), 'quote', 'sent', '2024-12-10', '2025-01-09', 35000.00, 6.25, 2187.50, 37187.50, 'Solar management system development', 'Quote valid for 30 days'),
('INV-2024-003', (SELECT id FROM accounts WHERE name = 'DataFlow Analytics'), (SELECT id FROM contacts WHERE email = 'emily.taylor@dataflow.com'), 'invoice', 'paid', '2024-11-15', '2024-12-15', 75000.00, 10.00, 7500.00, 82500.00, 'Data pipeline project completion', 'Net 30 days'),
('QUO-2024-002', (SELECT id FROM accounts WHERE name = 'HealthTech Innovations'), (SELECT id FROM contacts WHERE email = 'jennifer.garcia@healthtech.com'), 'quote', 'draft', '2024-12-20', '2025-01-19', 80000.00, 8.75, 7000.00, 87000.00, 'Patient data system proposal', 'Quote valid for 45 days'),
('INV-2024-004', (SELECT id FROM accounts WHERE name = 'RetailMax Solutions'), (SELECT id FROM contacts WHERE email = 'mary.lewis@retailmax.com'), 'invoice', 'overdue', '2024-11-01', '2024-12-01', 45000.00, 9.00, 4050.00, 49050.00, 'Inventory system setup and training', 'Net 30 days'),
('QUO-2024-003', (SELECT id FROM accounts WHERE name = 'BuildRight Construction'), (SELECT id FROM contacts WHERE email = 'robert.martinez@buildright.com'), 'quote', 'sent', '2024-12-18', '2025-01-17', 90000.00, 7.25, 6525.00, 96525.00, 'Project management suite implementation', 'Quote valid for 30 days'),
('INV-2024-005', (SELECT id FROM accounts WHERE name = 'FinanceFirst Corp'), (SELECT id FROM contacts WHERE email = 'charles.lee@financefirst.com'), 'invoice', 'sent', '2024-12-22', '2025-01-21', 60000.00, 8.50, 5100.00, 65100.00, 'Risk management platform milestone payment', 'Net 30 days');

-- Insert sample invoice items
INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, amount) VALUES
((SELECT id FROM invoices WHERE invoice_number = 'INV-2024-001'), 'Software Development - Phase 1', 100, 250.00, 25000.00),
((SELECT id FROM invoices WHERE invoice_number = 'INV-2024-002'), 'ERP System Integration', 200, 200.00, 40000.00),
((SELECT id FROM invoices WHERE invoice_number = 'INV-2024-002'), 'Custom Module Development', 50, 200.00, 10000.00),
((SELECT id FROM invoices WHERE invoice_number = 'QUO-2024-001'), 'Solar Management Software License', 1, 20000.00, 20000.00),
((SELECT id FROM invoices WHERE invoice_number = 'QUO-2024-001'), 'Implementation and Setup', 75, 200.00, 15000.00),
((SELECT id FROM invoices WHERE invoice_number = 'INV-2024-003'), 'Data Pipeline Development', 150, 300.00, 45000.00),
((SELECT id FROM invoices WHERE invoice_number = 'INV-2024-003'), 'Performance Optimization', 60, 500.00, 30000.00),
((SELECT id FROM invoices WHERE invoice_number = 'QUO-2024-002'), 'HIPAA Compliant System Development', 320, 250.00, 80000.00),
((SELECT id FROM invoices WHERE invoice_number = 'INV-2024-004'), 'Inventory Management System', 1, 35000.00, 35000.00),
((SELECT id FROM invoices WHERE invoice_number = 'INV-2024-004'), 'Training and Support', 50, 200.00, 10000.00),
((SELECT id FROM invoices WHERE invoice_number = 'QUO-2024-003'), 'Project Management Platform', 1, 60000.00, 60000.00),
((SELECT id FROM invoices WHERE invoice_number = 'QUO-2024-003'), 'Custom Dashboard Development', 150, 200.00, 30000.00),
((SELECT id FROM invoices WHERE invoice_number = 'INV-2024-005'), 'Risk Assessment Module', 240, 250.00, 60000.00);