import { useState, useEffect, useContext } from 'react';
import { CheckCircle, Clock, AlertTriangle, ListTodo, CheckSquare } from 'lucide-react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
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

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  if (!stats) return <div className="p-8 text-center text-red-500">Failed to load statistics</div>;

  const statCards = [
    { name: 'Total Tasks', value: stats.total, icon: ListTodo, color: 'text-primary', bg: 'bg-primary/10' },
    { name: 'Completed', value: stats.completed, icon: CheckCircle, color: 'text-success', bg: 'bg-green-100' },
    { name: 'In Progress', value: stats.inProgress, icon: Clock, color: 'text-blue-500', bg: 'bg-blue-100' },
    { name: 'Overdue', value: stats.overdue, icon: AlertTriangle, color: 'text-danger', bg: 'bg-red-100' },
  ];

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name.split(' ')[0]}! 👋</h1>
        <p className="text-gray-500 mt-2">Here's what's happening with your projects today.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.name} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 hover:shadow-md transition">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.bg} ${item.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{item.name}</p>
                <p className="text-2xl font-bold text-gray-900">{item.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-primary" />
            Quick Overview
          </h2>
        </div>
        <div className="p-8 text-center bg-gray-50/50">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
            <CheckSquare className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-gray-900 font-medium mb-1">Stay on top of your work</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">
            Navigate to the Projects tab to view your Kanban boards, or go to Tasks to see a detailed list of all your assigned work.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
