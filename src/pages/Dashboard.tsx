import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/auth';
import api from '../lib/api';
import { Loader2, Search, Filter, CheckCircle, Clock, AlertCircle, LayoutDashboard, MessageSquare, Star } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [technicians, setTechnicians] = useState<any[]>([]);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [activeTab, setActiveTab] = useState<'complaints' | 'feedbacks'>('complaints');

  // Admin assignment state
  const [assigningId, setAssigningId] = useState<number | null>(null);
  const [selectedTech, setSelectedTech] = useState('');

  useEffect(() => {
    fetchData();
    // Real-time sync using polling (AJAX/Fetch equivalent)
    const interval = setInterval(() => {
      fetchData();
    }, 3000); // Poll every 3 seconds
    
    return () => clearInterval(interval);
  }, [user]);

  const fetchData = async () => {
    // Don't set isLoading to true on every poll to avoid flickering
    try {
      const [complaintsRes, techsRes, feedbacksRes] = await Promise.all([
        api.get('/complaints'),
        user?.role === 'admin' || user?.role === 'hod' ? api.get('/technicians') : Promise.resolve({ data: [] }),
        user?.role === 'hod' ? api.get('/hod/feedbacks') : Promise.resolve({ data: [] })
      ]);
      setComplaints(Array.isArray(complaintsRes.data) ? complaintsRes.data : []);
      if (user?.role === 'admin' || user?.role === 'hod') {
        setTechnicians(Array.isArray(techsRes.data) ? techsRes.data : []);
      }
      if (user?.role === 'hod') {
        setFeedbacks(Array.isArray(feedbacksRes.data) ? feedbacksRes.data : []);
      }
    } catch (error) {
      console.error('Failed to fetch data', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (id: number, newStatus: string) => {
    try {
      await api.patch(`/complaints/${id}`, { status: newStatus });
      fetchData();
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  const handleAssignTechnician = async (id: number) => {
    if (!selectedTech) return;
    try {
      await api.patch(`/complaints/${id}`, { technicianId: parseInt(selectedTech) });
      setAssigningId(null);
      setSelectedTech('');
      fetchData();
    } catch (error) {
      console.error('Failed to assign technician', error);
    }
  };

  const safeComplaints = Array.isArray(complaints) ? complaints : [];
  const safeTechnicians = Array.isArray(technicians) ? technicians : [];
  const safeFeedbacks = Array.isArray(feedbacks) ? feedbacks : [];
  
  const filteredComplaints = safeComplaints.filter(c => {
    const matchSearch = c.complaint.complaintId.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        c.complaint.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter ? c.complaint.status === statusFilter : true;
    const matchCategory = categoryFilter ? c.complaint.category === categoryFilter : true;
    return matchSearch && matchStatus && matchCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-600 bg-red-50 border-red-200';
      case 'Medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'Low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin h-8 w-8 text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            {user?.role === 'hod' ? `${user.department} HOD Dashboard` : 
             user?.role === 'faculty' ? 'Faculty Dashboard' : 'Dashboard'}
          </h1>
          <p className="text-gray-200 mt-1">
            {user?.role === 'hod' ? 'Manage your complaints and monitor faculty feedback.' : 
             user?.role === 'faculty' ? 'Manage your complaints and track their status.' :
             'Manage and track your campus complaints.'}
          </p>
        </div>
      </div>

      {user?.role === 'hod' && (
        <div className="flex border-b border-white/20">
          <button
            onClick={() => setActiveTab('complaints')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'complaints'
                ? 'border-white text-white'
                : 'border-transparent text-gray-300 hover:text-white hover:border-white/50'
            }`}
          >
            Complaints
          </button>
          <button
            onClick={() => setActiveTab('feedbacks')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'feedbacks'
                ? 'border-white text-white'
                : 'border-transparent text-gray-300 hover:text-white hover:border-white/50'
            }`}
          >
            Faculty Feedback
          </button>
        </div>
      )}

      {activeTab === 'complaints' ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 transition-transform hover:-translate-y-1">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                <LayoutDashboard size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Total Complaints</p>
                <h3 className="text-2xl font-bold text-gray-900">{safeComplaints.length}</h3>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 transition-transform hover:-translate-y-1">
              <div className="w-12 h-12 bg-yellow-50 text-yellow-600 rounded-xl flex items-center justify-center">
                <Clock size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Pending</p>
                <h3 className="text-2xl font-bold text-gray-900">{safeComplaints.filter(c => c.complaint.status === 'Pending').length}</h3>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 transition-transform hover:-translate-y-1">
              <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
                <CheckCircle size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Resolved</p>
                <h3 className="text-2xl font-bold text-gray-900">{safeComplaints.filter(c => c.complaint.status === 'Resolved').length}</h3>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white/90 backdrop-blur-sm p-5 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search by ID or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            >
              <option value="">All Categories</option>
              <option value="Equipment">Equipment</option>
              <option value="Faculty">Faculty</option>
              <option value="Security">Security</option>
              <option value="Discipline">Discipline</option>
              <option value="General">General</option>
            </select>
          </div>

          {/* Complaints List */}
          <div className="grid grid-cols-1 gap-6">
            {filteredComplaints.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                <CheckCircle className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                <h3 className="text-lg font-medium text-gray-900">No complaints found</h3>
                <p className="text-gray-500">Try adjusting your filters or search term.</p>
              </div>
            ) : (
              filteredComplaints.map((item) => (
                <div key={item.complaint.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                  <div className="p-6">
                    <div className="flex flex-col lg:flex-row justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-mono font-bold text-indigo-600">{item.complaint.complaintId}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(item.complaint.status)}`}>
                            {item.complaint.status}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(item.complaint.priority)}`}>
                            {item.complaint.priority} Priority
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">{item.complaint.category} Issue</h3>
                        <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                          <Clock size={14} />
                          {format(new Date(item.complaint.createdAt), 'MMM d, yyyy h:mm a')}
                        </p>
                      </div>
                      
                      {/* Role-specific actions */}
                      <div className="flex flex-col items-end gap-2">
                        {(user?.role === 'admin' || user?.role === 'hod') && (
                          <div className="flex items-center gap-2">
                            {assigningId === item.complaint.id ? (
                              <div className="flex items-center gap-2">
                                <select
                                  value={selectedTech}
                                  onChange={(e) => setSelectedTech(e.target.value)}
                                  className="text-sm border border-gray-300 rounded-md px-2 py-1"
                                >
                                  <option value="">Select Tech...</option>
                                  {safeTechnicians.filter(t => t.department === item.complaint.assignedDepartment || !item.complaint.assignedDepartment).map(t => (
                                    <option key={t.id} value={t.id}>{t.name} ({t.department})</option>
                                  ))}
                                </select>
                                <button 
                                  onClick={() => handleAssignTechnician(item.complaint.id)}
                                  className="text-xs bg-indigo-600 text-white px-2 py-1 rounded hover:bg-indigo-700"
                                >
                                  Save
                                </button>
                                <button 
                                  onClick={() => setAssigningId(null)}
                                  className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded hover:bg-gray-300"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button 
                                onClick={() => setAssigningId(item.complaint.id)}
                                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                              >
                                {item.technician ? 'Reassign' : 'Assign Technician'}
                              </button>
                            )}
                          </div>
                        )}

                        {user?.role === 'technician' && item.complaint.status !== 'Resolved' && (
                          <div className="flex gap-2">
                            {item.complaint.status === 'Pending' && (
                              <button 
                                onClick={() => handleStatusUpdate(item.complaint.id, 'In Progress')}
                                className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition-colors"
                              >
                                Start Work
                              </button>
                            )}
                            {item.complaint.status === 'In Progress' && (
                              <button 
                                onClick={() => handleStatusUpdate(item.complaint.id, 'Resolved')}
                                className="text-sm bg-green-600 text-white px-3 py-1.5 rounded-md hover:bg-green-700 transition-colors"
                              >
                                Mark Resolved
                              </button>
                            )}
                          </div>
                        )}

                        {user?.role === 'hod' && item.complaint.status !== 'Resolved' && (
                           <div className="flex gap-2">
                           {item.complaint.status === 'Pending' && (
                             <button 
                               onClick={() => handleStatusUpdate(item.complaint.id, 'In Progress')}
                               className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition-colors"
                             >
                               Approve & Start
                             </button>
                           )}
                           {item.complaint.status === 'In Progress' && (
                             <button 
                               onClick={() => handleStatusUpdate(item.complaint.id, 'Resolved')}
                               className="text-sm bg-green-600 text-white px-3 py-1.5 rounded-md hover:bg-green-700 transition-colors"
                             >
                               Mark Resolved
                             </button>
                           )}
                         </div>
                        )}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <div>
                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Details</h4>
                        <p className="text-sm text-gray-800 whitespace-pre-wrap">{item.complaint.description}</p>
                        
                        {item.complaint.mediaUrl && (
                          <div className="mt-3">
                            <a href={item.complaint.mediaUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-600 hover:underline flex items-center gap-1">
                              <AlertCircle size={14} /> View Attached Media
                            </a>
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-3">
                        <div>
                          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Location</h4>
                          <p className="text-sm text-gray-800">
                            {item.complaint.block}, Floor {item.complaint.floor}, Room {item.complaint.roomNumber}
                          </p>
                        </div>
                        
                        {(user?.role === 'admin' || user?.role === 'technician' || user?.role === 'hod') && (
                          <div>
                            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">User Info</h4>
                            <p className="text-sm text-gray-800">
                              {item.user?.name} ({item.complaint.registrationNumber})
                              {item.complaint.isAnonymous && <span className="ml-2 text-xs bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded">Anonymous</span>}
                            </p>
                            <p className="text-xs text-gray-500">{item.complaint.school} - {item.complaint.program}</p>
                          </div>
                        )}

                        {(user?.role === 'student' || user?.role === 'admin' || user?.role === 'faculty') && (
                          <div>
                            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Assigned To</h4>
                            {item.technician ? (
                              <p className="text-sm text-gray-800">
                                {item.technician.name} 
                                {item.technician.mobileNumber && <span className="text-gray-500 ml-1">({item.technician.mobileNumber})</span>}
                              </p>
                            ) : (
                              <p className="text-sm text-gray-500 italic">Not assigned yet (Routed to {item.complaint.assignedDepartment})</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {safeFeedbacks.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
              <MessageSquare className="mx-auto h-12 w-12 text-gray-300 mb-3" />
              <h3 className="text-lg font-medium text-gray-900">No feedback received yet</h3>
              <p className="text-gray-500">Feedback from students will appear here.</p>
            </div>
          ) : (
            safeFeedbacks.map((item) => (
              <div key={item.feedback.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{item.feedback.facultyName}</h3>
                    <p className="text-sm text-indigo-600 font-medium">{item.feedback.subject}</p>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={18}
                        className={star <= item.feedback.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-gray-700 italic mb-4">"{item.feedback.comments}"</p>
                <div className="flex justify-between items-center text-xs text-gray-500 border-t pt-3">
                  <span>Submitted by: {item.user.name}</span>
                  <span>{format(new Date(item.feedback.createdAt), 'MMM d, yyyy')}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
