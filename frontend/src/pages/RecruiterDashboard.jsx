import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState({});
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', required_skills: '',
    experience_required: '', salary_range: '', location: '',
  });
  const [editingJob, setEditingJob] = useState(null);
  const [formError, setFormError] = useState('');

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    try {
      const res = await API.get('/jobs', { params: { per_page: 100 } });
      const myJobs = res.data.jobs.filter(j => j.created_by === user.id);
      setJobs(myJobs);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchApplicants = async (jobId) => {
    try {
      const res = await API.get(`/jobs/${jobId}/applicants`);
      setApplicants(prev => ({ ...prev, [jobId]: res.data }));
      setSelectedJob(jobId);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      if (editingJob) {
        await API.put(`/jobs/${editingJob}`, form);
      } else {
        await API.post('/jobs', form);
      }
      setShowForm(false);
      setEditingJob(null);
      setForm({ title: '', description: '', required_skills: '', experience_required: '', salary_range: '', location: '' });
      fetchJobs();
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Failed to save job');
    }
  };

  const handleEdit = (job) => {
    setForm({
      title: job.title, description: job.description, required_skills: job.required_skills,
      experience_required: job.experience_required || '', salary_range: job.salary_range || '', location: job.location || '',
    });
    setEditingJob(job.id);
    setShowForm(true);
  };

  const handleDelete = async (jobId) => {
    if (!confirm('Delete this job? All applications will be removed.')) return;
    try { await API.delete(`/jobs/${jobId}`); fetchJobs(); }
    catch (err) { console.error(err); }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await API.patch(`/applications/${applicationId}/status?new_status=${newStatus}`);
      if (selectedJob) fetchApplicants(selectedJob);
    } catch (err) { console.error(err); }
  };

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-emerald-400';
    if (score >= 40) return 'text-amber-400';
    return 'text-red-400';
  };

  const getScoreBg = (score) => {
    if (score >= 70) return 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/30';
    if (score >= 40) return 'from-amber-500/20 to-amber-500/5 border-amber-500/30';
    return 'from-red-500/20 to-red-500/5 border-red-500/30';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Recruiter Dashboard</h1>
          <p className="text-gray-400 mt-1">Manage your job postings and review candidates</p>
        </div>
        <button onClick={() => { setShowForm(true); setEditingJob(null); setForm({ title: '', description: '', required_skills: '', experience_required: '', salary_range: '', location: '' }); }} className="btn-primary">
          + New Job
        </button>
      </div>

      {/* Job Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="glass-card p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
            <h2 className="text-xl font-bold text-white mb-6">
              {editingJob ? 'Edit Job' : 'Post New Job'}
            </h2>
            {formError && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{formError}</div>}
            <form onSubmit={handleSubmit} className="space-y-4" id="job-form">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Job Title *</label>
                <input id="job-title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input-field" placeholder="Senior Software Engineer" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Description *</label>
                <textarea id="job-description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="input-field min-h-[120px] resize-y" placeholder="Describe the role, responsibilities..." required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Required Skills * (comma-separated)</label>
                <input id="job-skills" value={form.required_skills} onChange={e => setForm({...form, required_skills: e.target.value})} className="input-field" placeholder="Python, FastAPI, PostgreSQL, Docker" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Experience</label>
                  <input value={form.experience_required} onChange={e => setForm({...form, experience_required: e.target.value})} className="input-field" placeholder="3-5 years" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Salary Range</label>
                  <input value={form.salary_range} onChange={e => setForm({...form, salary_range: e.target.value})} className="input-field" placeholder="$80k-$120k" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Location</label>
                <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="input-field" placeholder="Remote / San Francisco, CA" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">{editingJob ? 'Update' : 'Post Job'}</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="glass-card p-5">
          <p className="text-3xl font-bold text-white">{jobs.length}</p>
          <p className="text-sm text-gray-400">Total Jobs</p>
        </div>
        <div className="glass-card p-5">
          <p className="text-3xl font-bold text-emerald-400">{jobs.filter(j => j.is_active).length}</p>
          <p className="text-sm text-gray-400">Active Jobs</p>
        </div>
        <div className="glass-card p-5">
          <p className="text-3xl font-bold text-primary-400">
            {Object.values(applicants).reduce((sum, arr) => sum + arr.length, 0)}
          </p>
          <p className="text-sm text-gray-400">Total Applicants</p>
        </div>
      </div>

      {/* Jobs List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Jobs */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-white">Your Jobs</h2>
          {loading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="glass-card p-5 animate-pulse">
                <div className="h-5 bg-white/10 rounded w-2/3 mb-2" />
                <div className="h-4 bg-white/5 rounded w-1/2" />
              </div>
            ))
          ) : jobs.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <p className="text-gray-400">No jobs posted yet. Create your first job!</p>
            </div>
          ) : (
            jobs.map(job => (
              <div key={job.id} className={`glass-card p-5 cursor-pointer transition-all duration-200 ${selectedJob === job.id ? 'border-primary-500/50 bg-primary-500/5' : 'hover:bg-white/5'}`}
                onClick={() => fetchApplicants(job.id)}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-white">{job.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{job.location || 'No location'} · {new Date(job.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-1.5 ml-2">
                    <button onClick={(e) => { e.stopPropagation(); handleEdit(job); }} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors" title="Edit">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(job.id); }} className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors" title="Delete">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {job.required_skills.split(',').slice(0, 3).map((s, i) => (
                    <span key={i} className="px-2 py-0.5 text-xs rounded bg-white/5 text-gray-400">{s.trim()}</span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right: Applicants */}
        <div>
          <h2 className="text-lg font-semibold text-white mb-4">
            {selectedJob ? `Applicants — Ranked by AI Score` : 'Select a job to view applicants'}
          </h2>
          {selectedJob && applicants[selectedJob] ? (
            applicants[selectedJob].length === 0 ? (
              <div className="glass-card p-8 text-center"><p className="text-gray-400">No applications yet</p></div>
            ) : (
              <div className="space-y-3">
                {applicants[selectedJob].map((app, idx) => (
                  <div key={app.id} className="glass-card p-5 animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold text-white">{app.candidate_name || 'Unknown'}</p>
                        <p className="text-sm text-gray-500">{app.candidate_email}</p>
                      </div>
                      {app.match_score !== null && (
                        <div className={`px-3 py-2 rounded-xl bg-gradient-to-b border ${getScoreBg(app.match_score)}`}>
                          <p className={`text-xl font-bold ${getScoreColor(app.match_score)}`}>{app.match_score.toFixed(0)}%</p>
                          <p className="text-[10px] text-gray-400 text-center">Match</p>
                        </div>
                      )}
                    </div>
                    {app.matched_skills && (
                      <div className="mb-3 space-y-2">
                        <div className="flex flex-wrap gap-1">
                          {JSON.parse(app.matched_skills).map((s, i) => (
                            <span key={i} className="px-1.5 py-0.5 text-[10px] rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">✓ {s}</span>
                          ))}
                          {app.missing_skills && JSON.parse(app.missing_skills).map((s, i) => (
                            <span key={i} className="px-1.5 py-0.5 text-[10px] rounded bg-red-500/10 text-red-400 border border-red-500/20">✕ {s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        className="input-field !py-1.5 !px-2 text-sm !w-auto"
                      >
                        <option value="pending">Pending</option>
                        <option value="screening">Screening</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="glass-card p-12 text-center">
              <svg className="w-12 h-12 text-gray-600 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              <p className="text-gray-400">Click a job to view its applicants</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
