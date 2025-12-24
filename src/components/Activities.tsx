import React, { useState, useEffect } from 'react';
import { Activity as ActivityIcon, Plus, Search, Edit3, Trash2, Calendar, Phone, Mail, MessageSquare, CheckSquare, Clock } from 'lucide-react';
import { supabase, Activity, Account, Contact, Opportunity } from '../lib/supabase';
import { format, parseISO } from 'date-fns';

const Activities = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [formData, setFormData] = useState({
    type: 'call',
    subject: '',
    description: '',
    status: 'planned',
    priority: 'medium',
    due_date: '',
    account_id: '',
    contact_id: '',
    opportunity_id: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterActivities();
  }, [activities, searchTerm, filterType, filterStatus]);

  const fetchData = async () => {
    try {
      const [activitiesResponse, accountsResponse, contactsResponse, opportunitiesResponse] = await Promise.all([
        supabase
          .from('activities')
          .select(`
            *,
            account:accounts(name, id),
            contact:contacts(first_name, last_name, id),
            opportunity:opportunities(name, id)
          `)
          .order('due_date', { ascending: false, nullsLast: true }),
        supabase
          .from('accounts')
          .select('id, name')
          .eq('status', 'active')
          .order('name', { ascending: true }),
        supabase
          .from('contacts')
          .select('id, account_id, first_name, last_name')
          .eq('status', 'active')
          .order('first_name', { ascending: true }),
        supabase
          .from('opportunities')
          .select('id, name, account_id')
          .neq('stage', 'closed_lost')
          .order('name', { ascending: true })
      ]);

      if (activitiesResponse.error) throw activitiesResponse.error;
      if (accountsResponse.error) throw accountsResponse.error;
      if (contactsResponse.error) throw contactsResponse.error;
      if (opportunitiesResponse.error) throw opportunitiesResponse.error;

      setActivities(activitiesResponse.data || []);
      setAccounts(accountsResponse.data || []);
      setContacts(contactsResponse.data || []);
      setOpportunities(opportunitiesResponse.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterActivities = () => {
    let filtered = activities;

    if (searchTerm) {
      filtered = filtered.filter(activity =>
        activity.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.account?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(activity => activity.type === filterType);
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(activity => activity.status === filterStatus);
    }

    setFilteredActivities(filtered);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const activityData = {
        ...formData,
        due_date: formData.due_date || null,
        account_id: formData.account_id || null,
        contact_id: formData.contact_id || null,
        opportunity_id: formData.opportunity_id || null,
        completed_at: formData.status === 'completed' ? new Date().toISOString() : null
      };

      if (selectedActivity) {
        const { error } = await supabase
          .from('activities')
          .update(activityData)
          .eq('id', selectedActivity.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('activities')
          .insert([activityData]);
        if (error) throw error;
      }

      setShowModal(false);
      setSelectedActivity(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving activity:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this activity?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('activities')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error deleting activity:', error);
    }
  };

  const handleMarkComplete = async (activity: Activity) => {
    try {
      const { error } = await supabase
        .from('activities')
        .update({ 
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', activity.id);

      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error marking activity as complete:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      type: 'call',
      subject: '',
      description: '',
      status: 'planned',
      priority: 'medium',
      due_date: '',
      account_id: '',
      contact_id: '',
      opportunity_id: ''
    });
  };

  const openModal = (activity?: Activity) => {
    if (activity) {
      setSelectedActivity(activity);
      setFormData({
        type: activity.type,
        subject: activity.subject,
        description: activity.description || '',
        status: activity.status,
        priority: activity.priority,
        due_date: activity.due_date ? activity.due_date.split('T')[0] : '',
        account_id: activity.account_id || '',
        contact_id: activity.contact_id || '',
        opportunity_id: activity.opportunity_id || ''
      });
    } else {
      setSelectedActivity(null);
      resetForm();
    }
    setShowModal(true);
  };

  const getActivityIcon = (type: string) => {
    const icons = {
      call: Phone,
      meeting: Calendar,
      email: Mail,
      note: MessageSquare,
      task: CheckSquare
    };
    return icons[type as keyof typeof icons] || ActivityIcon;
  };

  const getActivityColor = (type: string) => {
    const colors = {
      call: 'bg-blue-100 text-blue-600',
      meeting: 'bg-green-100 text-green-600',
      email: 'bg-purple-100 text-purple-600',
      note: 'bg-gray-100 text-gray-600',
      task: 'bg-orange-100 text-orange-600'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-600';
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      planned: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status as keyof typeof colors]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'text-gray-500',
      medium: 'text-blue-500',
      high: 'text-red-500'
    };
    return colors[priority as keyof typeof colors] || 'text-gray-500';
  };

  const getContactsForAccount = (accountId: string) => {
    return contacts.filter(contact => contact.account_id === accountId);
  };

  const getOpportunitiesForAccount = (accountId: string) => {
    return opportunities.filter(opp => opp.account_id === accountId);
  };

  const isOverdue = (dueDate: string, status: string) => {
    if (status === 'completed' || !dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  if (loading && activities.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Activities</h1>
          <p className="text-gray-600 mt-1">Track calls, meetings, emails, and tasks</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>New Activity</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search activities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Types</option>
            <option value="call">Calls</option>
            <option value="meeting">Meetings</option>
            <option value="email">Emails</option>
            <option value="note">Notes</option>
            <option value="task">Tasks</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="planned">Planned</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Activities List */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <div className="divide-y divide-gray-200">
          {filteredActivities.length > 0 ? (
            filteredActivities.map((activity) => {
              const ActivityTypeIcon = getActivityIcon(activity.type);
              const overdue = isOverdue(activity.due_date || '', activity.status);
              
              return (
                <div key={activity.id} className={`px-6 py-4 hover:bg-gray-50 ${overdue ? 'bg-red-50' : ''}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className={`p-2 rounded-full ${getActivityColor(activity.type)}`}>
                        <ActivityTypeIcon className="h-4 w-4" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-3 mb-1">
                          <h3 className="text-sm font-medium text-gray-900">
                            {activity.subject}
                          </h3>
                          {getStatusBadge(activity.status)}
                          <div className="flex items-center space-x-1">
                            <Clock className={`h-3 w-3 ${getPriorityColor(activity.priority)}`} />
                            <span className={`text-xs font-medium ${getPriorityColor(activity.priority)}`}>
                              {activity.priority.charAt(0).toUpperCase() + activity.priority.slice(1)}
                            </span>
                          </div>
                          {overdue && (
                            <span className="text-xs text-red-600 font-medium">
                              Overdue
                            </span>
                          )}
                        </div>
                        
                        {activity.description && (
                          <p className="text-sm text-gray-600 mb-2">
                            {activity.description}
                          </p>
                        )}
                        
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          {activity.account && (
                            <span>Account: {activity.account.name}</span>
                          )}
                          {activity.contact && (
                            <span>Contact: {activity.contact.first_name} {activity.contact.last_name}</span>
                          )}
                          {activity.opportunity && (
                            <span>Opportunity: {activity.opportunity.name}</span>
                          )}
                        </div>
                        
                        {activity.due_date && (
                          <div className="mt-2 flex items-center text-xs text-gray-500">
                            <Calendar className="h-3 w-3 mr-1" />
                            Due: {format(parseISO(activity.due_date), 'MMM dd, yyyy HH:mm')}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      {activity.status === 'planned' && (
                        <button
                          onClick={() => handleMarkComplete(activity)}
                          className="text-green-600 hover:text-green-900 p-1"
                          title="Mark Complete"
                        >
                          <CheckSquare className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => openModal(activity)}
                        className="text-blue-600 hover:text-blue-900 p-1"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(activity.id)}
                        className="text-red-600 hover:text-red-900 p-1"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12">
              <ActivityIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No activities found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || filterType !== 'all' || filterStatus !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Start tracking your interactions and tasks'
                }
              </p>
              {!searchTerm && filterType === 'all' && filterStatus === 'all' && (
                <button
                  onClick={() => openModal()}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Activity
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {selectedActivity ? 'Edit Activity' : 'New Activity'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type *
                  </label>
                  <select
                    required
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="call">Call</option>
                    <option value="meeting">Meeting</option>
                    <option value="email">Email</option>
                    <option value="note">Note</option>
                    <option value="task">Task</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="planned">Planned</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter activity subject"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.due_date}
                    onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Account
                  </label>
                  <select
                    value={formData.account_id}
                    onChange={(e) => {
                      setFormData({
                        ...formData, 
                        account_id: e.target.value,
                        contact_id: '',
                        opportunity_id: ''
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select an account</option>
                    {accounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact
                  </label>
                  <select
                    value={formData.contact_id}
                    onChange={(e) => setFormData({...formData, contact_id: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    disabled={!formData.account_id}
                  >
                    <option value="">Select a contact</option>
                    {getContactsForAccount(formData.account_id).map((contact) => (
                      <option key={contact.id} value={contact.id}>
                        {contact.first_name} {contact.last_name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Opportunity
                  </label>
                  <select
                    value={formData.opportunity_id}
                    onChange={(e) => setFormData({...formData, opportunity_id: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    disabled={!formData.account_id}
                  >
                    <option value="">Select an opportunity</option>
                    {getOpportunitiesForAccount(formData.account_id).map((opp) => (
                      <option key={opp.id} value={opp.id}>
                        {opp.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Add activity details, notes, or outcomes..."
                />
              </div>
              
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setSelectedActivity(null);
                    resetForm();
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Saving...' : selectedActivity ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Activities;