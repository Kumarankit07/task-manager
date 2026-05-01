import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, User as UserIcon, Plus } from 'lucide-react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';

const ProjectDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // New task modal
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', assignedTo: '', dueDate: '', status: 'pending' });

  const fetchProjectData = async () => {
    try {
      const [projRes, tasksRes] = await Promise.all([
        api.get('/projects'),
        api.get(`/tasks?projectId=${id}`)
      ]);
      const currentProj = projRes.data.find(p => p._id === id);
      setProject(currentProj);
      setTasks(tasksRes.data.filter(t => t.projectId?._id === id || t.projectId === id));
    } catch (error) {
      console.error('Error fetching project data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectData();
  }, [id]);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchProjectData();
    } catch (error) {
      console.error('Error updating task status', error);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tasks', { ...newTask, projectId: id });
      setShowTaskModal(false);
      setNewTask({ title: '', description: '', assignedTo: '', dueDate: '', status: 'pending' });
      fetchProjectData();
    } catch (error) {
      console.error('Error creating task', error);
    }
  };

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  if (!project) return <div className="p-8 text-center text-red-500">Project not found</div>;

  const columns = [
    { id: 'pending', title: 'To Do', color: 'border-yellow-400', bg: 'bg-yellow-50' },
    { id: 'in-progress', title: 'In Progress', color: 'border-blue-400', bg: 'bg-blue-50' },
    { id: 'completed', title: 'Done', color: 'border-success', bg: 'bg-green-50' }
  ];

  const getTasksByStatus = (status) => tasks.filter(t => t.status === status);
  const isOverdue = (date) => new Date(date) < new Date() && new Date(date).toDateString() !== new Date().toDateString();

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/projects" className="p-2 hover:bg-gray-100 rounded-lg transition"><ArrowLeft className="w-5 h-5 text-gray-500" /></Link>
          <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
        </div>
        {user?.role === 'admin' && (
          <button onClick={() => setShowTaskModal(true)} className="flex items-center gap-2 bg-primary hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow-sm transition">
            <Plus className="w-4 h-4" /> Add Task
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8 flex-1 items-start">
        {/* LEFT: Project Info */}
        <div className="w-full lg:w-1/4 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-2">About</h2>
            <p className="text-gray-600 text-sm mb-6">{project.description || 'No description provided.'}</p>
            
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Team Members ({project.members?.length})</h3>
            <div className="space-y-3">
              {project.members?.map(member => (
                <div key={member._id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{member.name}</p>
                    <p className="text-xs text-gray-500">{member.email}</p>
                  </div>
                </div>
              ))}
              {project.members?.length === 0 && <p className="text-sm text-gray-500">No members added yet.</p>}
            </div>
          </div>
        </div>

        {/* RIGHT: Kanban Board */}
        <div className="w-full lg:w-3/4 flex gap-6 overflow-x-auto pb-4 h-full">
          {columns.map(col => (
            <div key={col.id} className={`flex-1 min-w-[300px] bg-gray-50/50 rounded-xl border border-gray-200 flex flex-col max-h-[calc(100vh-140px)]`}>
              <div className={`p-4 border-t-4 ${col.color} bg-white rounded-t-xl border-b border-gray-200 flex justify-between items-center sticky top-0`}>
                <h3 className="font-bold text-gray-800">{col.title}</h3>
                <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs font-medium">
                  {getTasksByStatus(col.id).length}
                </span>
              </div>
              
              <div className="p-4 flex-1 overflow-y-auto space-y-4">
                {getTasksByStatus(col.id).map(task => (
                  <div key={task._id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition group">
                    <h4 className="font-semibold text-gray-900 mb-2">{task.title}</h4>
                    {task.description && <p className="text-xs text-gray-500 mb-4 line-clamp-2">{task.description}</p>}
                    
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                      <div className="flex items-center gap-1" title="Assigned to">
                        <UserIcon className="w-3.5 h-3.5" />
                        <span className="font-medium text-gray-700">{task.assignedTo?.name || 'Unassigned'}</span>
                      </div>
                      {task.dueDate && (
                        <div className={`flex items-center gap-1 ${isOverdue(task.dueDate) && task.status !== 'completed' ? 'text-danger font-semibold' : ''}`}>
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </div>
                      )}
                    </div>
                    
                    <div className="pt-3 border-t border-gray-100">
                      <select
                        className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 focus:ring-primary outline-none"
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                      >
                        <option value="pending">Move to To Do</option>
                        <option value="in-progress">Move to In Progress</option>
                        <option value="completed">Move to Done</option>
                      </select>
                    </div>
                  </div>
                ))}
                {getTasksByStatus(col.id).length === 0 && (
                  <div className="text-center py-8 text-sm text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                    No tasks here
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Simple Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Create Task</h2>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-primary outline-none" 
                  value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea className="w-full px-3 py-2 border rounded-lg focus:ring-primary outline-none" rows="2"
                  value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
                <select className="w-full px-3 py-2 border rounded-lg focus:ring-primary outline-none"
                  value={newTask.assignedTo} onChange={e => setNewTask({...newTask, assignedTo: e.target.value})}>
                  <option value="">Unassigned</option>
                  {project.members?.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input type="date" className="w-full px-3 py-2 border rounded-lg focus:ring-primary outline-none"
                  value={newTask.dueDate} onChange={e => setNewTask({...newTask, dueDate: e.target.value})} />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowTaskModal(false)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-200">Cancel</button>
                <button type="submit" className="flex-1 bg-primary text-white py-2 rounded-lg font-medium hover:bg-indigo-700">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetails;
