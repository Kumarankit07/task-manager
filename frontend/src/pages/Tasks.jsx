import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    projectId: '',
    assignedTo: '',
    dueDate: ''
  });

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

  const fetchDependencies = async () => {
    try {
      const [projRes, usersRes] = await Promise.all([
        api.get('/projects'),
        api.get('/auth/users')
      ]);
      setProjects(projRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      console.error('Error fetching dependencies', error);
    }
  };

  useEffect(() => {
    fetchTasks();
    if (user?.role === 'admin') {
      fetchDependencies();
    }
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tasks', formData);
      setShowForm(false);
      setFormData({ title: '', description: '', projectId: '', assignedTo: '', dueDate: '' });
      fetchTasks();
    } catch (error) {
      console.error('Error creating task', error);
    }
  };

  const updateStatus = async (taskId, status) => {
    try {
      await api.put(`/tasks/${taskId}`, { status });
      fetchTasks();
    } catch (error) {
      console.error('Error updating status', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (loading) return <div className="p-8 text-center">Loading tasks...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
        {user?.role === 'admin' && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-primary hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition"
          >
            {showForm ? 'Cancel' : 'Create Task'}
          </button>
        )}
      </div>

      {showForm && user?.role === 'admin' && (
        <div className="bg-white p-6 rounded-xl shadow-md mb-8 border border-gray-100">
          <h2 className="text-xl font-bold mb-4 text-gray-800">New Task</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="col-span-full">
              <label className="block text-gray-700 text-sm font-bold mb-2">Task Title</label>
              <input
                type="text" required
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </div>
            <div className="col-span-full">
              <label className="block text-gray-700 text-sm font-bold mb-2">Description</label>
              <textarea
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" rows="2"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              ></textarea>
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Project</label>
              <select required className="w-full px-3 py-2 border rounded-lg outline-none"
                value={formData.projectId} onChange={(e) => setFormData({...formData, projectId: e.target.value})}>
                <option value="">Select Project</option>
                {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Assign To</label>
              <select className="w-full px-3 py-2 border rounded-lg outline-none"
                value={formData.assignedTo} onChange={(e) => setFormData({...formData, assignedTo: e.target.value})}>
                <option value="">Select User</option>
                {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Due Date</label>
              <input type="date" className="w-full px-3 py-2 border rounded-lg outline-none"
                value={formData.dueDate} onChange={(e) => setFormData({...formData, dueDate: e.target.value})} />
            </div>
            <div className="col-span-full mt-2">
              <button type="submit" className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition">
                Save Task
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        <ul className="divide-y divide-gray-200">
          {tasks.map((task) => (
            <li key={task._id} className="p-6 hover:bg-gray-50 transition">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <p className="text-lg font-semibold text-gray-900 truncate">{task.title}</p>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">{task.description}</p>
                  <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                    <p>Project: <span className="font-medium text-gray-700">{task.projectId?.name || 'N/A'}</span></p>
                    <p>Assignee: <span className="font-medium text-gray-700">{task.assignedTo?.name || 'Unassigned'}</span></p>
                    {task.dueDate && <p>Due: <span className="font-medium text-gray-700">{new Date(task.dueDate).toLocaleDateString()}</span></p>}
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    className="text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary px-3 py-1.5"
                    value={task.status}
                    onChange={(e) => updateStatus(task._id, e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            </li>
          ))}
          {tasks.length === 0 && (
            <li className="p-12 text-center text-gray-500">No tasks found.</li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default Tasks;
