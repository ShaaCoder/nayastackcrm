import React, { useEffect, useState } from 'react';
import { 
  Building, 
  Users, 
  UserPlus, 
  TrendingUp, 
  DollarSign,
  Calendar,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { supabase } from '../lib/supabase';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalAccounts: 0,
    totalContacts: 0,
    totalLeads: 0,
    totalOpportunities: 0,
    pipelineValue: 0,
    monthlyRevenue: 0,
    activitiesThisWeek: 0,
    overdueInvoices: 0
  });

  const [pipelineData, setPipelineData] = useState([]);
  const [leadStatusData, setLeadStatusData] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch basic counts
      const [accounts, contacts, leads, opportunities, activities, invoices] = await Promise.all([
        supabase.from('accounts').select('id').eq('status', 'active'),
        supabase.from('contacts').select('id').eq('status', 'active'),
        supabase.from('leads').select('id, status, estimated_value').in('status', ['new', 'contacted', 'qualified']),
        supabase.from('opportunities').select('id, stage, amount').not('stage', 'in', '(closed_won,closed_lost)'),
        supabase.from('activities').select('id, type, subject, created_at').order('created_at', { ascending: false }).limit(5),
        supabase.from('invoices').select('id, status, total_amount')
      ]);

      console.log('Dashboard data fetched:', {
        accounts: accounts.data?.length,
        contacts: contacts.data?.length,
        leads: leads.data?.length,
        opportunities: opportunities.data?.length,
        activities: activities.data?.length,
        invoices: invoices.data?.length
      });

      // Calculate pipeline value (only open opportunities)
      const pipelineValue = opportunities.data?.reduce((sum, opp) => sum + (parseFloat(opp.amount) || 0), 0) || 0;

      // Calculate monthly revenue (paid invoices)
      const monthlyRevenue = invoices.data?.filter(inv => inv.status === 'paid')
        .reduce((sum, inv) => sum + (parseFloat(inv.total_amount) || 0), 0) || 0;

      // Count overdue invoices
      const overdueCount = invoices.data?.filter(inv => inv.status === 'overdue').length || 0;

      // Count activities this week
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const weeklyActivities = activities.data?.filter(activity =>
        new Date(activity.created_at) > oneWeekAgo
      ).length || 0;

      setStats({
        totalAccounts: accounts.data?.length || 0,
        totalContacts: contacts.data?.length || 0,
        totalLeads: leads.data?.length || 0,
        totalOpportunities: opportunities.data?.length || 0,
        pipelineValue,
        monthlyRevenue,
        activitiesThisWeek: weeklyActivities,
        overdueInvoices: overdueCount
      });

      // Pipeline stage data
      const stageGroups = opportunities.data?.reduce((acc, opp) => {
        acc[opp.stage] = (acc[opp.stage] || 0) + (parseFloat(opp.amount) || 0);
        return acc;
      }, {}) || {};

      setPipelineData(Object.entries(stageGroups).map(([stage, amount]) => ({
        stage: stage.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        amount
      })));

      // Lead status data
      const statusGroups = leads.data?.reduce((acc, lead) => {
        acc[lead.status] = (acc[lead.status] || 0) + 1;
        return acc;
      }, {}) || {};

      setLeadStatusData(Object.entries(statusGroups).map(([status, count]) => ({
        status: status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
        count
      })));

      setRecentActivities(activities.data || []);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = 'blue' }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {trend && (
            <div className="flex items-center mt-2">
              {trend === 'up' ? (
                <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
              ) : (
                <ArrowDownRight className="h-4 w-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {trendValue}
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full bg-${color}-50`}>
          <Icon className={`h-6 w-6 text-${color}-600`} />
        </div>
      </div>
    </div>
  );

  const barChartData = {
    labels: pipelineData.map(item => item.stage),
    datasets: [
      {
        label: 'Pipeline Value ($)',
        data: pipelineData.map(item => item.amount),
        backgroundColor: 'rgba(37, 99, 235, 0.8)',
        borderColor: 'rgba(37, 99, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  const doughnutChartData = {
    labels: leadStatusData.map(item => item.status),
    datasets: [
      {
        data: leadStatusData.map(item => item.count),
        backgroundColor: [
          '#3B82F6',
          '#10B981',
          '#F59E0B',
          '#EF4444',
          '#8B5CF6'
        ],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value: any) {
            return '$' + value.toLocaleString();
          }
        }
      }
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Accounts"
          value={stats.totalAccounts.toLocaleString()}
          icon={Building}
          color="blue"
          trend="up"
          trendValue="+12% this month"
        />
        <StatCard
          title="Active Contacts"
          value={stats.totalContacts.toLocaleString()}
          icon={Users}
          color="green"
          trend="up"
          trendValue="+8% this month"
        />
        <StatCard
          title="Open Leads"
          value={stats.totalLeads.toLocaleString()}
          icon={UserPlus}
          color="amber"
          trend="up"
          trendValue="+15% this month"
        />
        <StatCard
          title="Pipeline Value"
          value={formatCurrency(stats.pipelineValue)}
          icon={TrendingUp}
          color="purple"
          trend="up"
          trendValue="+22% this month"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Monthly Revenue"
          value={formatCurrency(stats.monthlyRevenue)}
          icon={DollarSign}
          color="green"
        />
        <StatCard
          title="Activities This Week"
          value={stats.activitiesThisWeek.toString()}
          icon={Calendar}
          color="blue"
        />
        <StatCard
          title="Open Opportunities"
          value={stats.totalOpportunities.toString()}
          icon={TrendingUp}
          color="purple"
        />
        <StatCard
          title="Overdue Invoices"
          value={stats.overdueInvoices.toString()}
          icon={DollarSign}
          color="red"
          trend={stats.overdueInvoices > 0 ? 'down' : 'up'}
          trendValue={stats.overdueInvoices > 0 ? 'Needs attention' : 'All current'}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Pipeline by Stage</h3>
          <div className="h-64">
            {pipelineData.length > 0 ? (
              <Bar data={barChartData} options={chartOptions} />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No pipeline data available
              </div>
            )}
          </div>
        </div>

        {/* Lead Status Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Leads by Status</h3>
          <div className="h-64">
            {leadStatusData.length > 0 ? (
              <Doughnut 
                data={doughnutChartData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom' as const,
                    },
                  },
                }} 
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No lead data available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {recentActivities.length > 0 ? (
            recentActivities.map((activity, index) => (
              <div key={activity.id || index} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${
                      activity.type === 'call' ? 'bg-blue-100 text-blue-600' :
                      activity.type === 'meeting' ? 'bg-green-100 text-green-600' :
                      activity.type === 'email' ? 'bg-purple-100 text-purple-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      <Calendar className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {activity.subject}
                      </p>
                      <p className="text-sm text-gray-500 capitalize">
                        {activity.type} • {new Date(activity.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="px-6 py-8 text-center text-gray-500">
              No recent activities found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;