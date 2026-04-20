import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [resume, setResume] = useState(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    API.get(`/jobs/${id}`)
      .then((res) => setJob(res.data))
      .catch(() => navigate('/jobs'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!resume) return setError('Please select a resume PDF');
    setError('');
    setApplying(true);

    const formData = new FormData();
    formData.append('resume', resume);

    try {
      await API.post(`/applications/apply?job_id=${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess('Application submitted! AI is analyzing your resume...');
      setResume(null);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-10 bg-white/10 rounded w-2/3 mb-4" />
        <div className="h-5 bg-white/5 rounded w-1/3 mb-8" />
        <div className="h-40 bg-white/5 rounded" />
      </div>
    );
  }

  if (!job) return null;

  const skills = job.required_skills.split(',').map((s) => s.trim());

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/jobs" className="hover:text-primary-400 transition-colors">Jobs</Link>
        <span>/</span>
        <span className="text-gray-300">{job.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-8">
            <h1 className="text-3xl font-bold text-white mb-4">{job.title}</h1>

            <div className="flex flex-wrap gap-4 text-sm text-gray-400 mb-6">
              {job.location && (
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  {job.location}
                </span>
              )}
              {job.experience_required && (
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {job.experience_required}
                </span>
              )}
              {job.salary_range && (
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {job.salary_range}
                </span>
              )}
            </div>

            <h2 className="text-lg font-semibold text-white mb-3">Job Description</h2>
            <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">{job.description}</div>
          </div>

          <div className="glass-card p-8">
            <h2 className="text-lg font-semibold text-white mb-4">Required Skills</h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, i) => (
                <span key={i} className="px-3 py-1.5 rounded-lg bg-primary-500/10 text-primary-400 border border-primary-500/20 text-sm font-medium">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Apply Card */}
          {user?.role === 'candidate' && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Apply Now</h3>

              {success ? (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
                  <p className="font-medium mb-1">✓ Application Submitted</p>
                  <p className="text-emerald-400/70 text-xs">{success}</p>
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-4" id="apply-form">
                  {error && (
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Upload Resume (PDF)</label>
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/10 rounded-xl cursor-pointer hover:border-primary-500/30 hover:bg-white/5 transition-all duration-200">
                      {resume ? (
                        <div className="text-center">
                          <svg className="w-8 h-8 text-emerald-400 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          <p className="text-sm text-gray-300">{resume.name}</p>
                          <p className="text-xs text-gray-500">{(resume.size / 1024).toFixed(1)} KB</p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <svg className="w-8 h-8 text-gray-600 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                          <p className="text-sm text-gray-400">Click to upload PDF</p>
                        </div>
                      )}
                      <input id="resume-upload" type="file" accept=".pdf" className="hidden" onChange={(e) => setResume(e.target.files[0])} />
                    </label>
                  </div>
                  <button id="apply-submit" type="submit" disabled={applying} className="btn-primary w-full">
                    {applying ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Submitting...
                      </span>
                    ) : 'Submit Application'}
                  </button>
                </form>
              )}
            </div>
          )}

          {!user && (
            <div className="glass-card p-6 text-center">
              <p className="text-gray-400 mb-4">Sign in to apply for this job</p>
              <Link to="/login" className="btn-primary inline-block">Sign In</Link>
            </div>
          )}

          {/* Job Info */}
          <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wider">Job Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Posted</span>
                <span className="text-gray-300">{new Date(job.created_at).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className={job.is_active ? 'badge-success' : 'badge-danger'}>
                  {job.is_active ? 'Active' : 'Closed'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Skills</span>
                <span className="text-gray-300">{skills.length} required</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
