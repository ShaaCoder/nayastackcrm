import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Account {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  website?: string;
  industry?: string;
  company_size?: string;
  annual_revenue?: number;
  billing_address?: string;
  shipping_address?: string;
  status: 'active' | 'inactive' | 'prospect';
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  account_id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  mobile?: string;
  position?: string;
  department?: string;
  is_primary: boolean;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
  account?: Account;
}

export interface Lead {
  id: string;
  first_name: string;
  last_name: string;
  company?: string;
  email?: string;
  phone?: string;
  source?: string;
  status: 'new' | 'contacted' | 'qualified' | 'lost' | 'converted';
  priority: 'low' | 'medium' | 'high';
  estimated_value?: number;
  notes?: string;
  assigned_to?: string;
  converted_account_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Opportunity {
  id: string;
  account_id: string;
  contact_id?: string;
  name: string;
  stage: 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost';
  amount: number;
  probability: number;
  expected_close_date?: string;
  actual_close_date?: string;
  description?: string;
  created_at: string;
  updated_at: string;
  account?: Account;
  contact?: Contact;
}

export interface Activity {
  id: string;
  type: 'call' | 'meeting' | 'email' | 'note' | 'task';
  subject: string;
  description?: string;
  status: 'planned' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  due_date?: string;
  completed_at?: string;
  account_id?: string;
  contact_id?: string;
  opportunity_id?: string;
  lead_id?: string;
  created_at: string;
  updated_at: string;
  account?: Account;
  contact?: Contact;
  opportunity?: Opportunity;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  account_id: string;
  contact_id?: string;
  type: 'invoice' | 'quote';
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  issue_date: string;
  due_date?: string;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  notes?: string;
  terms?: string;
  created_at: string;
  updated_at: string;
  account?: Account;
  contact?: Contact;
  invoice_items?: InvoiceItem[];
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
  created_at: string;
}