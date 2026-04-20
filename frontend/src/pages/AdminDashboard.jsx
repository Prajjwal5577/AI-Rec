import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes, jobsRes, appsRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/users'),
        API.get('/admin/jobs'),
        API.get('/admin/applications'),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setJobs(jobsRes.data);
      setApplications(appsRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Delete this user? This action cannot be undone.')) return;
    try { await API.delete(`/admin/users/${userId}`); fetchData(); }
    catch (err) { alert(err.response?.data?.detail || 'Failed'); }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'users', label: 'Users', icon: '👥' },
    { id: 'jobs', label: 'Jobs', icon: '💼' },
    { id: 'applications', label: 'Applications', icon: '📄' },
  ];

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="h-10 bg-white/10 rounded w-1/3 mb-8 animate-pulse" />
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => <div key={i} className="glass-card p-6 animate-pulse"><div className="h-8 bg-white/10 rounded mb-2" /><div className="h-4 bg-white/5 rounded w-1/2" /></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
      <p className="text-gray-400 mb-8">Platform overview and management</p>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Users', value: stats.total_users, color: 'from-blue-500 to-blue-600', icon: '👥' },
            { label: 'Total Jobs', value: stats.total_jobs, color: 'from-purple-500 to-purple-600', icon: '💼' },
            { label: 'Active Jobs', value: stats.active_jobs, color: 'from-emerald-500 to-emerald-600', icon: '✅' },
            { label: 'Applications', value: stats.total_applications, color: 'from-amber-500 to-amber-600', icon: '📄' },
          ].map((stat, i) => (
            <div key={i} className="glass-card p-6 relative overflow-hidden group animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />
              <span className="text-2xl">{stat.icon}</span>
              <p className="text-3xl font-bold text-white mt-2">{stat.value}</p>
              <p className="text-sm text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 glass-card mb-6 w-fit">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id ? 'bg-primary-600 text-white shadow-glow' : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}>
            <span className="mr-1.5">{tab.icon}</span>{tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Recent Users</h3>
            <div className="space-y-3">
              {users.slice(0, 5).map(u => (
                <div key={u.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-white">{u.full_name}</p>
                    <p className="text-xs text-gray-500">{u.email}</p>
                  </div>
                  <span className={`badge ${u.role === 'admin' ? 'badge-danger' : u.role === 'recruiter' ? 'badge-info' : 'badge-success'}`}>
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Recent Jobs</h3>
            <div className="space-y-3">
              {jobs.slice(0, 5).map(j => (
                <div key={j.id} className="py-2 border-b border-white/5 last:border-0">
                  <p className="text-sm font-medium text-white">{j.title}</p>
                  <p className="text-xs text-gray-500">{j.location || 'No location'} · {new Date(j.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-4 text-gray-400 font-medium">ID</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Name</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Email</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Role</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Joined</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 text-gray-500">#{u.id}</td>
                    <td className="p-4 text-white font-medium">{u.full_name}</td>
                    <td className="p-4 text-gray-400">{u.email}</td>
                    <td className="p-4">
                      <span className={`badge ${u.role === 'admin' ? 'badge-danger' : u.role === 'recruiter' ? 'badge-info' : 'badge-success'}`}>{u.role}</span>
                    </td>
                    <td className="p-4 text-gray-500">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      {u.role !== 'admin' && (
                        <button onClick={() => handleDeleteUser(u.id)} className="btn-danger text-xs !px-3 !py-1">Delete</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'jobs' && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-4 text-gray-400 font-medium">ID</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Title</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Location</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Status</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Created</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map(j => (
                  <tr key={j.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 text-gray-500">#{j.id}</td>
                    <td className="p-4 text-white font-medium">{j.title}</td>
                    <td className="p-4 text-gray-400">{j.location || '—'}</td>
                    <td className="p-4"><span className={j.is_active ? 'badge-success' : 'badge-danger'}>{j.is_active ? 'Active' : 'Closed'}</span></td>
                    <td className="p-4 text-gray-500">{new Date(j.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'applications' && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-4 text-gray-400 font-medium">ID</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Candidate</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Job</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Score</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Status</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Applied</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(app => (
                  <tr key={app.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 text-gray-500">#{app.id}</td>
                    <td className="p-4 text-white font-medium">{app.candidate_name || `User #${app.candidate_id}`}</td>
                    <td className="p-4 text-gray-400">{app.job_title || `Job #${app.job_id}`}</td>
                    <td className="p-4">
                      {app.match_score !== null ? (
                        <span className={`font-bold ${app.match_score >= 70 ? 'text-emerald-400' : app.match_score >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
                          {app.match_score.toFixed(0)}%
                        </span>
                      ) : '—'}
                    </td>
                    <td className="p-4"><span className={`badge ${app.status === 'accepted' ? 'badge-success' : app.status === 'rejected' ? 'badge-danger' : 'badge-info'}`}>{app.status}</span></td>
                    <td className="p-4 text-gray-500">{new Date(app.applied_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
