import React, { useState, useEffect } from 'react';
import { 
  Download, 
  RefreshCw, 
  Settings, 
  Globe, 
  Phone, 
  MapPin, 
  Star,
  CheckCircle,
  AlertCircle,
  Clock,
  Plus
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface IntegrationSource {
  id: string;
  name: string;
  icon: React.ReactNode;
  status: 'connected' | 'disconnected' | 'error';
  lastSync: string;
  totalLeads: number;
  newLeads: number;
  apiKey?: string;
  isEnabled: boolean;
}

interface ExternalLead {
  id: string;
  source: string;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  location?: string;
  rating?: number;
  category?: string;
  description?: string;
  leadScore: number;
  imported: boolean;
  createdAt: string;
}

const LeadIntegrations = () => {
  const [integrations, setIntegrations] = useState<IntegrationSource[]>([
    {
      id: 'justdial',
      name: 'JustDial',
      icon: <Phone className="h-5 w-5" />,
      status: 'connected',
      lastSync: '2024-01-15T10:30:00Z',
      totalLeads: 156,
      newLeads: 12,
      isEnabled: true
    },
    {
      id: 'google',
      name: 'Google My Business',
      icon: <Globe className="h-5 w-5" />,
      status: 'connected',
      lastSync: '2024-01-15T09:15:00Z',
      totalLeads: 89,
      newLeads: 7,
      isEnabled: true
    },
    {
      id: 'facebook',
      name: 'Facebook Leads',
      icon: <Globe className="h-5 w-5" />,
      status: 'disconnected',
      lastSync: '2024-01-10T14:20:00Z',
      totalLeads: 45,
      newLeads: 0,
      isEnabled: false
    },
    {
      id: 'linkedin',
      name: 'LinkedIn Sales Navigator',
      icon: <Globe className="h-5 w-5" />,
      status: 'error',
      lastSync: '2024-01-12T16:45:00Z',
      totalLeads: 23,
      newLeads: 0,
      isEnabled: true
    }
  ]);

  const [externalLeads, setExternalLeads] = useState<ExternalLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSource, setSelectedSource] = useState('all');
  const [showSettings, setShowSettings] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<IntegrationSource | null>(null);

  useEffect(() => {
    fetchExternalLeads();
  }, [selectedSource]);

  const fetchExternalLeads = async () => {
    setLoading(true);
    try {
      // Simulate API calls to external platforms
      const mockLeads: ExternalLead[] = [
        {
          id: 'jd_001',
          source: 'justdial',
          name: 'Rajesh Kumar',
          phone: '+91-9876543210',
          email: 'rajesh.kumar@email.com',
          company: 'Kumar Enterprises',
          location: 'Mumbai, Maharashtra',
          rating: 4.2,
          category: 'Manufacturing',
          description: 'Looking for CRM software for manufacturing business',
          leadScore: 85,
          imported: false,
          createdAt: '2024-01-15T10:30:00Z'
        },
        {
          id: 'gmb_001',
          source: 'google',
          name: 'Priya Sharma',
          phone: '+91-9123456789',
          email: 'priya.sharma@company.com',
          company: 'Sharma Solutions',
          location: 'Delhi, India',
          rating: 4.8,
          category: 'IT Services',
          description: 'Interested in customer management solutions',
          leadScore: 92,
          imported: false,
          createdAt: '2024-01-15T09:15:00Z'
        },
        {
          id: 'jd_002',
          source: 'justdial',
          name: 'Amit Patel',
          phone: '+91-9988776655',
          company: 'Patel Trading Co.',
          location: 'Ahmedabad, Gujarat',
          rating: 3.9,
          category: 'Trading',
          description: 'Need lead management system',
          leadScore: 78,
          imported: false,
          createdAt: '2024-01-15T08:45:00Z'
        },
        {
          id: 'gmb_002',
          source: 'google',
          name: 'Sneha Reddy',
          phone: '+91-9876512345',
          email: 'sneha@reddytech.com',
          company: 'Reddy Technologies',
          location: 'Hyderabad, Telangana',
          rating: 4.5,
          category: 'Technology',
          description: 'Looking for comprehensive CRM solution',
          leadScore: 88,
          imported: false,
          createdAt: '2024-01-14T16:20:00Z'
        }
      ];

      const filteredLeads = selectedSource === 'all' 
        ? mockLeads 
        : mockLeads.filter(lead => lead.source === selectedSource);

      setExternalLeads(filteredLeads);
    } catch (error) {
      console.error('Error fetching external leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const syncLeads = async (sourceId: string) => {
    setLoading(true);
    try {
      // Simulate API sync
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update integration status
      setIntegrations(prev => prev.map(integration => 
        integration.id === sourceId 
          ? { 
              ...integration, 
              lastSync: new Date().toISOString(),
              status: 'connected' as const
            }
          : integration
      ));

      // Refresh leads
      await fetchExternalLeads();
    } catch (error) {
      console.error('Error syncing leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const importLead = async (lead: ExternalLead) => {
    try {
      // Convert external lead to CRM lead format
      const leadData = {
        first_name: lead.name.split(' ')[0],
        last_name: lead.name.split(' ').slice(1).join(' ') || '',
        company: lead.company,
        email: lead.email,
        phone: lead.phone,
        source: `${lead.source.charAt(0).toUpperCase() + lead.source.slice(1)} Integration`,
        status: 'new',
        priority: lead.leadScore >= 90 ? 'high' : lead.leadScore >= 70 ? 'medium' : 'low',
        estimated_value: lead.leadScore * 100, // Simple scoring to value conversion
        notes: `${lead.description || ''}\nLocation: ${lead.location || 'N/A'}\nCategory: ${lead.category || 'N/A'}\nRating: ${lead.rating || 'N/A'}\nLead Score: ${lead.leadScore}`,
        assigned_to: 'Sales Team'
      };

      const { error } = await supabase
        .from('leads')
        .insert([leadData]);

      if (error) throw error;

      // Mark as imported
      setExternalLeads(prev => prev.map(l => 
        l.id === lead.id ? { ...l, imported: true } : l
      ));

      alert('Lead imported successfully!');
    } catch (error) {
      console.error('Error importing lead:', error);
      alert('Error importing lead. Please try again.');
    }
  };

  const importAllLeads = async () => {
    const unimportedLeads = externalLeads.filter(lead => !lead.imported);
    
    for (const lead of unimportedLeads) {
      await importLead(lead);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'text-green-600 bg-green-50';
      case 'error':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getLeadScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-50';
    if (score >= 70) return 'text-blue-600 bg-blue-50';
    if (score >= 50) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Lead Integrations</h1>
          <p className="text-gray-600 mt-1">Import leads from JustDial, Google, and other platforms</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowSettings(true)}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2"
          >
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </button>
          <button
            onClick={importAllLeads}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            disabled={externalLeads.filter(l => !l.imported).length === 0}
          >
            <Download className="h-4 w-4" />
            <span>Import All</span>
          </button>
        </div>
      </div>

      {/* Integration Sources */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {integrations.map((integration) => (
          <div key={integration.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-50 rounded-lg">
                  {integration.icon}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{integration.name}</h3>
                  <div className="flex items-center space-x-1">
                    {getStatusIcon(integration.status)}
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(integration.status)}`}>
                      {integration.status.charAt(0).toUpperCase() + integration.status.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => syncLeads(integration.id)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg"
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Leads</span>
                <span className="font-medium">{integration.totalLeads}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">New Leads</span>
                <span className="font-medium text-blue-600">{integration.newLeads}</span>
              </div>
              <div className="text-xs text-gray-500">
                Last sync: {new Date(integration.lastSync).toLocaleDateString()}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Source
            </label>
            <select
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Sources</option>
              <option value="justdial">JustDial</option>
              <option value="google">Google My Business</option>
              <option value="facebook">Facebook</option>
              <option value="linkedin">LinkedIn</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={fetchExternalLeads}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* External Leads */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            External Leads ({externalLeads.length})
          </h2>
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {externalLeads.map((lead) => (
              <div key={lead.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-sm font-medium text-gray-900">{lead.name}</h3>
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                        {lead.source.charAt(0).toUpperCase() + lead.source.slice(1)}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${getLeadScoreColor(lead.leadScore)}`}>
                        Score: {lead.leadScore}
                      </span>
                      {lead.imported && (
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
                          Imported
                        </span>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-2">
                        <Phone className="h-3 w-3" />
                        <span>{lead.phone}</span>
                      </div>
                      {lead.email && (
                        <div className="flex items-center space-x-2">
                          <span>📧</span>
                          <span>{lead.email}</span>
                        </div>
                      )}
                      {lead.company && (
                        <div className="flex items-center space-x-2">
                          <span>🏢</span>
                          <span>{lead.company}</span>
                        </div>
                      )}
                      {lead.location && (
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-3 w-3" />
                          <span>{lead.location}</span>
                        </div>
                      )}
                      {lead.rating && (
                        <div className="flex items-center space-x-2">
                          <Star className="h-3 w-3 text-yellow-500" />
                          <span>{lead.rating}/5</span>
                        </div>
                      )}
                      {lead.category && (
                        <div className="flex items-center space-x-2">
                          <span>🏷️</span>
                          <span>{lead.category}</span>
                        </div>
                      )}
                    </div>
                    
                    {lead.description && (
                      <p className="text-sm text-gray-600 mt-2">{lead.description}</p>
                    )}
                    
                    <div className="text-xs text-gray-500 mt-2">
                      Created: {new Date(lead.createdAt).toLocaleString()}
                    </div>
                  </div>
                  
                  <div className="ml-4">
                    {!lead.imported ? (
                      <button
                        onClick={() => importLead(lead)}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors flex items-center space-x-1"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Import</span>
                      </button>
                    ) : (
                      <span className="text-green-600 text-sm font-medium">✓ Imported</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {externalLeads.length === 0 && (
              <div className="text-center py-12">
                <Globe className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No external leads found</h3>
                <p className="text-gray-600">
                  Try syncing with your connected platforms or check your integration settings.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Integration Settings</h2>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="px-6 py-4 space-y-6">
              {integrations.map((integration) => (
                <div key={integration.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-50 rounded-lg">
                        {integration.icon}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">{integration.name}</h3>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(integration.status)}
                          <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(integration.status)}`}>
                            {integration.status.charAt(0).toUpperCase() + integration.status.slice(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={integration.isEnabled}
                        onChange={(e) => {
                          setIntegrations(prev => prev.map(int => 
                            int.id === integration.id 
                              ? { ...int, isEnabled: e.target.checked }
                              : int
                          ));
                        }}
                        className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="text-sm text-gray-700">Enabled</span>
                    </label>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        API Key
                      </label>
                      <input
                        type="password"
                        placeholder="Enter API key..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sync Frequency
                      </label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                        <option value="hourly">Every Hour</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="manual">Manual Only</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Lead Score Threshold
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        defaultValue="50"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Only import leads with score above this threshold
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowSettings(false);
                  alert('Settings saved successfully!');
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadIntegrations;