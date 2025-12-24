import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Search, 
  Download, 
  Settings, 
  RefreshCw, 
  Star,
  Phone,
  Globe,
  Clock,
  DollarSign,
  Building,
  Filter,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { googleMapsLeadGenerator, GoogleBusinessLead, LocationFilter } from '../lib/googleMapsIntegration';

const GoogleMapsLeadGenerator = () => {
  const [leads, setLeads] = useState<GoogleBusinessLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchHistory, setSearchHistory] = useState<LocationFilter[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [importedLeads, setImportedLeads] = useState<Set<string>>(new Set());
  
  const [searchForm, setSearchForm] = useState<LocationFilter>({
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    radius: 10,
    businessType: 'Restaurant',
    keywords: ''
  });

  const [apiSettings, setApiSettings] = useState({
    apiKey: '',
    maxResults: 20,
    searchRadius: 10,
    enabled: false
  });

  const businessTypes = [
    'Restaurant', 'Hotel', 'Hospital', 'School', 'Bank', 'Gas Station',
    'Pharmacy', 'Shopping Mall', 'Gym', 'Beauty Salon', 'Car Repair',
    'Real Estate', 'Law Firm', 'Dentist', 'Veterinarian', 'Accounting',
    'Insurance', 'Travel Agency', 'Electronics Store', 'Clothing Store', 'Supermarket'
  ];

  const indianCities = [
    'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata',
    'Pune', 'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow', 'Kanpur',
    'Nagpur', 'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Pimpri-Chinchwad',
    'Patna', 'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra', 'Nashik'
  ];

  const indianStates = [
    'Maharashtra', 'Delhi', 'Karnataka', 'Telangana', 'Tamil Nadu', 'West Bengal',
    'Gujarat', 'Rajasthan', 'Uttar Pradesh', 'Madhya Pradesh', 'Andhra Pradesh',
    'Punjab', 'Haryana', 'Bihar', 'Odisha', 'Kerala', 'Jharkhand', 'Assam'
  ];

  useEffect(() => {
    // Load API settings from environment or localStorage
    const savedApiKey = localStorage.getItem('google_maps_api_key') || '';
    setApiSettings(prev => ({
      ...prev,
      apiKey: savedApiKey,
      enabled: !!savedApiKey
    }));

    // Load search history
    const savedHistory = localStorage.getItem('google_maps_search_history');
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }
  }, []);

  const handleSearch = async () => {
    if (!apiSettings.enabled) {
      alert('Google Maps API is not enabled. Please enable it in settings first.');
      setShowSettings(true);
      return;
    }

    if (!apiSettings.apiKey || apiSettings.apiKey.trim() === '') {
      alert('Google Maps API key is missing. Please add your API key in settings first.');
      setShowSettings(true);
      return;
    }

    setLoading(true);
    try {
      // Configure the lead generator
      const updatedConfig = {
        apiKey: apiSettings.apiKey,
        enabled: true,
        searchRadius: apiSettings.searchRadius,
        maxResults: apiSettings.maxResults,
        businessTypes: businessTypes
      };

      // Update the configuration
      Object.assign(googleMapsLeadGenerator.config, updatedConfig);

      const results = await googleMapsLeadGenerator.searchBusinessesByLocation(searchForm);
      setLeads(results);

      // Add to search history
      const newHistory = [searchForm, ...searchHistory.slice(0, 9)]; // Keep last 10 searches
      setSearchHistory(newHistory);
      localStorage.setItem('google_maps_search_history', JSON.stringify(newHistory));

      if (results.length === 0) {
        alert('No new leads found for this location and business type. All businesses may already be in your database.');
      }

    } catch (error) {
      console.error('Error searching for leads:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      if (errorMessage.includes('REQUEST_DENIED')) {
        alert('Google Maps API access denied. Please:\n\n1. Verify your API key is correct\n2. Enable Geocoding API, Places API, and Places Details API in Google Cloud Console\n3. Check your billing settings\n4. Ensure your API key has proper restrictions');
      } else if (errorMessage.includes('OVER_QUERY_LIMIT')) {
        alert('Google Maps API quota exceeded. Please check your billing settings and usage limits in Google Cloud Console.');
      } else {
        alert(`Error searching for leads: ${errorMessage}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const importLead = async (lead: GoogleBusinessLead) => {
    try {
      await googleMapsLeadGenerator.saveLeadsToDatabase([lead]);
      setImportedLeads(prev => new Set([...prev, lead.placeId]));
      alert('Lead imported successfully!');
    } catch (error) {
      console.error('Error importing lead:', error);
      alert(`Error importing lead: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const importAllLeads = async () => {
    if (leads.length === 0) return;

    try {
      setLoading(true);
      const unimportedLeads = leads.filter(lead => !importedLeads.has(lead.placeId));
      
      if (unimportedLeads.length === 0) {
        alert('All leads have already been imported.');
        return;
      }

      await googleMapsLeadGenerator.saveLeadsToDatabase(unimportedLeads);
      
      // Mark all as imported
      const newImported = new Set([...importedLeads, ...unimportedLeads.map(l => l.placeId)]);
      setImportedLeads(newImported);
      
      alert(`Successfully imported ${unimportedLeads.length} leads!`);
    } catch (error) {
      console.error('Error importing leads:', error);
      alert(`Error importing leads: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const saveApiSettings = () => {
    if (!apiSettings.apiKey || apiSettings.apiKey.trim() === '') {
      alert('Please enter a valid Google Maps API key');
      return;
    }

    localStorage.setItem('google_maps_api_key', apiSettings.apiKey);
    setApiSettings(prev => ({ ...prev, enabled: true }));
    setShowSettings(false);
    alert('Settings saved successfully!');
  };

  const getLeadScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-blue-600 bg-blue-50';
    if (score >= 40) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const formatPhoneNumber = (phone?: string) => {
    if (!phone) return 'N/A';
    return phone.replace(/\s+/g, ' ').trim();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Google Maps Lead Generator</h1>
          <p className="text-gray-600 mt-1">Find and import business leads from Google Maps by location</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowSettings(true)}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2"
          >
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </button>
          {leads.length > 0 && (
            <button
              onClick={importAllLeads}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              disabled={loading || leads.every(lead => importedLeads.has(lead.placeId))}
            >
              <Download className="h-4 w-4" />
              <span>Import All ({leads.filter(lead => !importedLeads.has(lead.placeId)).length})</span>
            </button>
          )}
        </div>
      </div>

      {/* API Status */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-full ${apiSettings.enabled ? 'bg-green-100' : 'bg-red-100'}`}>
              {apiSettings.enabled ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600" />
              )}
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Google Maps API</h3>
              <p className="text-sm text-gray-600">
                {apiSettings.enabled ? 'Connected and ready' : 'Not configured - Click settings to add API key'}
              </p>
            </div>
          </div>
          <span className={`px-3 py-1 text-xs font-medium rounded-full ${
            apiSettings.enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {apiSettings.enabled ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>

      {/* Search Form */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Search Parameters</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              City *
            </label>
            <select
              value={searchForm.city}
              onChange={(e) => setSearchForm({...searchForm, city: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              {indianCities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              State *
            </label>
            <select
              value={searchForm.state}
              onChange={(e) => setSearchForm({...searchForm, state: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              {indianStates.map(state => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Business Type *
            </label>
            <select
              value={searchForm.businessType}
              onChange={(e) => setSearchForm({...searchForm, businessType: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              {businessTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search Radius (km)
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={searchForm.radius}
              onChange={(e) => setSearchForm({...searchForm, radius: parseInt(e.target.value) || 10})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Keywords (optional)
            </label>
            <input
              type="text"
              value={searchForm.keywords}
              onChange={(e) => setSearchForm({...searchForm, keywords: e.target.value})}
              placeholder="e.g., luxury, premium, organic"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleSearch}
              disabled={loading || !apiSettings.enabled}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              <span>{loading ? 'Searching...' : 'Search Leads'}</span>
            </button>
          </div>
        </div>

        {/* Search History */}
        {searchHistory.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Recent Searches</h3>
            <div className="flex flex-wrap gap-2">
              {searchHistory.slice(0, 5).map((search, index) => (
                <button
                  key={index}
                  onClick={() => setSearchForm(search)}
                  className="text-xs px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                >
                  {search.businessType} in {search.city}, {search.state}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {leads.length > 0 && (
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">
                Found {leads.length} Business Leads
              </h2>
              <div className="text-sm text-gray-600">
                {leads.filter(lead => !importedLeads.has(lead.placeId)).length} new leads available
              </div>
            </div>
          </div>

          <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
            {leads.map((lead) => (
              <div key={lead.placeId} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-sm font-medium text-gray-900">{lead.name}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${getLeadScoreColor(lead.leadScore)}`}>
                        Score: {lead.leadScore}
                      </span>
                      {importedLeads.has(lead.placeId) && (
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
                          ✓ Imported
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm text-gray-600 mb-3">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate">{lead.address}</span>
                      </div>
                      
                      {lead.phone && (
                        <div className="flex items-center space-x-2">
                          <Phone className="h-3 w-3" />
                          <span>{formatPhoneNumber(lead.phone)}</span>
                        </div>
                      )}
                      
                      {lead.website && (
                        <div className="flex items-center space-x-2">
                          <Globe className="h-3 w-3" />
                          <a 
                            href={lead.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 truncate"
                          >
                            Website
                          </a>
                        </div>
                      )}
                      
                      {lead.rating && (
                        <div className="flex items-center space-x-2">
                          <Star className="h-3 w-3 text-yellow-500" />
                          <span>{lead.rating}/5 ({lead.totalRatings || 0} reviews)</span>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-2">
                        <Building className="h-3 w-3" />
                        <span>{lead.businessType}</span>
                      </div>
                      
                      {lead.isOpen !== undefined && (
                        <div className="flex items-center space-x-2">
                          <Clock className="h-3 w-3" />
                          <span className={lead.isOpen ? 'text-green-600' : 'text-red-600'}>
                            {lead.isOpen ? 'Open Now' : 'Closed'}
                          </span>
                        </div>
                      )}
                    </div>

                    {lead.openingHours && lead.openingHours.length > 0 && (
                      <div className="text-xs text-gray-500 mb-2">
                        <strong>Hours:</strong> {lead.openingHours[0]}
                      </div>
                    )}
                  </div>

                  <div className="ml-4 flex flex-col items-end space-y-2">
                    <div className="text-right">
                      <div className="text-sm font-medium text-green-600">
                        Est. Value: ₹{(lead.leadScore * 100).toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500">
                        Priority: {lead.leadScore >= 80 ? 'High' : lead.leadScore >= 60 ? 'Medium' : 'Low'}
                      </div>
                    </div>
                    
                    {!importedLeads.has(lead.placeId) ? (
                      <button
                        onClick={() => importLead(lead)}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors flex items-center space-x-1"
                      >
                        <Download className="h-3 w-3" />
                        <span>Import</span>
                      </button>
                    ) : (
                      <span className="text-green-600 text-sm font-medium">✓ Imported</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Google Maps API Settings</h2>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Google Maps API Key *
                </label>
                <input
                  type="password"
                  value={apiSettings.apiKey}
                  onChange={(e) => setApiSettings({...apiSettings, apiKey: e.target.value})}
                  placeholder="Enter your Google Maps API key"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Get your API key from Google Cloud Console with Places API enabled
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Results per Search
                </label>
                <input
                  type="number"
                  min="5"
                  max="60"
                  value={apiSettings.maxResults}
                  onChange={(e) => setApiSettings({...apiSettings, maxResults: parseInt(e.target.value) || 20})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Default Search Radius (km)
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={apiSettings.searchRadius}
                  onChange={(e) => setApiSettings({...apiSettings, searchRadius: parseInt(e.target.value) || 10})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="bg-blue-50 p-3 rounded-lg">
                <h4 className="text-sm font-medium text-blue-900 mb-1">Required APIs</h4>
                <ul className="text-xs text-blue-800 space-y-1">
                  <li>• Places API (for business search)</li>
                  <li>• Geocoding API (for location conversion)</li>
                  <li>• Places Details API (for detailed info)</li>
                </ul>
              </div>
            </div>
            
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveApiSettings}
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

export default GoogleMapsLeadGenerator;