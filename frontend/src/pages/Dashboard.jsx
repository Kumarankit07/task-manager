import { useState, useEffect } from 'react';
import api from '../api/axios';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard');
        setStats(res.data);
      } catch (error) {
        console.error('Error fetching dashboard stats', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <div className="p-8 text-center">Loading dashboard...</div>;
  if (!stats) return <div className="p-8 text-center text-red-500">Failed to load statistics</div>;

  const statCards = [
    { name: 'Total Tasks', value: stats.total, color: 'bg-blue-500' },
    { name: 'Completed', value: stats.completed, color: 'bg-green-500' },
    { name: 'Pending', value: stats.pending, color: 'bg-yellow-500' },
    { name: 'In Progress', value: stats.inProgress, color: 'bg-indigo-500' },
    { name: 'Overdue', value: stats.overdue, color: 'bg-red-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
        {statCards.map((item) => (
          <div key={item.name} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden transform transition hover:-translate-y-1 hover:shadow-md">
            <div className={`h-2 ${item.color}`}></div>
            <div className="p-6">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{item.name}</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h2>
        <p className="text-gray-500">More details about your projects and tasks can be found in their respective tabs.</p>
        <div className="mt-4 flex items-center justify-center h-48 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
          <span className="text-gray-400">Activity chart goes here</span>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
