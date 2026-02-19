import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Users, GraduationCap, DollarSign, TrendingUp, Loader } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await api.get('/dashboard/stats');
      setStats(data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const feeChartData = stats?.monthlyFeeCollection?.map(item => ({
    month: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
    collection: item.collection
  })) || [];

  const statCards = [
    {
      title: 'Total Students',
      value: stats?.totalStudents || 0,
      icon: Users,
      color: 'bg-blue-500',
      change: '+12%'
    },
    {
      title: 'Teachers',
      value: stats?.totalTeachers || 0,
      icon: GraduationCap,
      color: 'bg-green-500',
      change: '+5%'
    },
    {
      title: 'Fee Collection',
      value: `₹${(stats?.feeCollection?.totalCollection || 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-yellow-500',
      change: `₹${(stats?.feeCollection?.pendingAmount || 0).toLocaleString()} pending`
    },
    {
      title: 'Attendance %',
      value: `${(stats?.attendancePercentage || 0).toFixed(1)}%`,
      icon: TrendingUp,
      color: 'bg-purple-500',
      change: '+2.5%'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome to your School ERP Dashboard</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
                  <p className="text-xs text-green-600 mt-1">{card.change}</p>
                </div>
                <div className={`${card.color} p-4 rounded-xl`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Fee Collection Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={feeChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="collection" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Fee Status Overview</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[
              { name: 'Paid', value: stats?.feeCollection?.paidCount || 0 },
              { name: 'Pending', value: stats?.feeCollection?.pendingCount || 0 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Stats</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <p className="text-2xl font-bold text-blue-600">{stats?.feeCollection?.paidCount || 0}</p>
            <p className="text-sm text-gray-600 mt-1">Paid Fees</p>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <p className="text-2xl font-bold text-yellow-600">{stats?.feeCollection?.pendingCount || 0}</p>
            <p className="text-sm text-gray-600 mt-1">Pending Fees</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <p className="text-2xl font-bold text-green-600">₹{(stats?.feeCollection?.totalCollection || 0).toLocaleString()}</p>
            <p className="text-sm text-gray-600 mt-1">Total Collected</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <p className="text-2xl font-bold text-purple-600">₹{(stats?.feeCollection?.pendingAmount || 0).toLocaleString()}</p>
            <p className="text-sm text-gray-600 mt-1">Pending Amount</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
