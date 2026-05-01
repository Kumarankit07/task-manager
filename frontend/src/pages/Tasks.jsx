import { useState, useEffect, useContext } from 'react';
import { Search, Filter, Clock, User as UserIcon, Calendar, CheckSquare } from 'lucide-react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
    } catch (error) {
      console.error('Error fetching tasks', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const updateStatus = async (taskId, status) => {
    try {
      await api.put(`/tasks/${taskId}`, { status });
      fetchTasks();
    } catch (error) {
      console.error('Error updating status', error);
    }
  };

  const isOverdue = (date) => new Date(date) < new Date() && new Date(date).toDateString() !== new Date().toDateString();

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed': return <span className="px-3 py-1 bg-green-100 text-success rounded-full text-xs font-bold uppercase tracking-wider">Done</span>;
      case 'in-progress': return <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-bold uppercase tracking-wider">In Progress</span>;
      default: return <span className="px-3 py-1 bg-yellow-100 text-warning rounded-full text-xs font-bold uppercase tracking-wider">To Do</span>;
    }
  };

  // Apply filters
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

  return (
    <div className="max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">All Tasks</h1>
          <p className="text-gray-500 mt-1">View and manage all your assigned tasks across projects.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none w-64"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative">
            <Filter className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select 
              className="pl-10 pr-8 py-2 border border-gray-200 rounded-xl appearance-none bg-white focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Done</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-2xl border border-gray-100 overflow-hidden">
        {filteredTasks.length > 0 ? (
          <ul className="divide-y divide-gray-100">
            {filteredTasks.map((task) => (
              <li key={task._id} className="p-6 hover:bg-gray-50/50 transition">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-gray-900">{task.title}</h3>
                      {getStatusBadge(task.status)}
                    </div>
                    {task.description && <p className="text-sm text-gray-500 mb-3">{task.description}</p>}
                    
                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-500">
                      <div className="flex items-center gap-1.5 bg-gray-100 px-2.5 py-1 rounded-lg">
                        <UserIcon className="w-4 h-4 text-gray-400" />
                        Assignee: <span className="text-gray-700">{task.assignedTo?.name || 'Unassigned'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-gray-100 px-2.5 py-1 rounded-lg">
                        <CheckSquare className="w-4 h-4 text-gray-400" />
                        Project: <span className="text-gray-700">{task.projectId?.name || 'Unknown'}</span>
                      </div>
                      {task.dueDate && (
                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg ${isOverdue(task.dueDate) && task.status !== 'completed' ? 'bg-red-50 text-danger' : 'bg-gray-100'}`}>
                          <Calendar className="w-4 h-4" />
                          Due: <span className={isOverdue(task.dueDate) && task.status !== 'completed' ? 'font-bold' : 'text-gray-700'}>
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0">
                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Update Status</label>
                    <select
                      className="w-full md:w-auto text-sm border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-primary/20 outline-none px-4 py-2 cursor-pointer bg-white"
                      value={task.status}
                      onChange={(e) => updateStatus(task._id, e.target.value)}
                    >
                      <option value="pending">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Done</option>
                    </select>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-20 text-center text-gray-500">
            <CheckSquare className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-lg font-medium text-gray-900">No tasks found</p>
            <p>Try adjusting your search or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tasks;
