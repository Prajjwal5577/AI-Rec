import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function MyApplications() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/applications/my')
      .then((res) => setApplications(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const getStatusBadge = (status) => {
    const map = {
      pending: 'badge-warning',
      screening: 'badge-info',
      reviewed: 'badge-info',
      shortlisted: 'badge-success',
      accepted: 'badge-success',
      rejected: 'badge-danger',
    };
    return map[status] || 'badge-info';
  };

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-emerald-400';
    if (score >= 40) return 'text-amber-400';
    return 'text-red-400';
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="h-10 bg-white/10 rounded w-1/3 mb-8 animate-pulse" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="glass-card p-6 mb-4 animate-pulse">
            <div className="h-6 bg-white/10 rounded w-1/2 mb-3" />
            <div className="h-4 bg-white/5 rounded w-1/3" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-2">My Applications</h1>
      <p className="text-gray-400 mb-8">Track the status of your job applications</p>

      {applications.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-gray-400 text-lg mb-2">No applications yet</p>
          <Link to="/jobs" className="btn-primary inline-block mt-4">Browse Jobs</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app, idx) => (
            <div key={app.id} className="glass-card-hover p-6 animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <Link to={`/jobs/${app.job_id}`} className="text-lg font-semibold text-white hover:text-primary-400 transition-colors">
                    {app.job_title || `Job #${app.job_id}`}
                  </Link>
                  <p className="text-sm text-gray-500 mt-1">
                    Applied {new Date(app.applied_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  {app.match_score !== null && (
                    <div className="text-center">
                      <p className={`text-2xl font-bold ${getScoreColor(app.match_score)}`}>
                        {app.match_score.toFixed(0)}%
                      </p>
                      <p className="text-xs text-gray-500">Match</p>
                    </div>
                  )}
                  <span className={getStatusBadge(app.status)}>
                    {app.status}
                  </span>
                </div>
              </div>

              {/* Skills breakdown */}
              {app.matched_skills && (
                <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-medium text-emerald-400 mb-2">✓ Matched Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {JSON.parse(app.matched_skills).map((s, i) => (
                        <span key={i} className="px-2 py-0.5 text-xs rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{s}</span>
                      ))}
                    </div>
                  </div>
                  {app.missing_skills && JSON.parse(app.missing_skills).length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-amber-400 mb-2">↑ Skills to Develop</p>
                      <div className="flex flex-wrap gap-1">
                        {JSON.parse(app.missing_skills).map((s, i) => (
                          <span key={i} className="px-2 py-0.5 text-xs rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
