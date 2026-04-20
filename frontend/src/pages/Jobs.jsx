import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const perPage = 9;

  useEffect(() => {
    fetchJobs();
  }, [page]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = { page, per_page: perPage };
      if (search) params.search = search;
      if (location) params.location = location;
      const res = await API.get('/jobs', { params });
      setJobs(res.data.jobs);
      setTotal(res.data.total);
    } catch (err) {
      console.error('Failed to fetch jobs', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-10 animate-fade-in">
        <h1 className="text-4xl font-bold mb-3">
          Find Your <span className="gradient-text">Dream Job</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Browse through AI-screened opportunities and let our smart matching find the perfect fit for your skills.
        </p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="glass-card p-4 mb-8 flex flex-col sm:flex-row gap-3" id="job-search-form">
        <div className="flex-1 relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input id="search-keyword" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field !pl-10" placeholder="Search by title, skills..." />
        </div>
        <div className="sm:w-48">
          <input id="search-location" value={location} onChange={(e) => setLocation(e.target.value)} className="input-field" placeholder="Location" />
        </div>
        <button type="submit" className="btn-primary !px-8">Search</button>
      </form>

      {/* Results count */}
      <p className="text-gray-400 text-sm mb-4">
        {total} job{total !== 1 ? 's' : ''} found
      </p>

      {/* Job Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="h-6 bg-white/10 rounded w-3/4 mb-3" />
              <div className="h-4 bg-white/5 rounded w-1/2 mb-4" />
              <div className="h-20 bg-white/5 rounded mb-4" />
              <div className="flex gap-2">
                <div className="h-6 bg-white/10 rounded-full w-16" />
                <div className="h-6 bg-white/10 rounded-full w-20" />
              </div>
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-20">
          <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p className="text-gray-400 text-lg">No jobs found</p>
          <p className="text-gray-600 text-sm mt-1">Try adjusting your search filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job, idx) => (
            <Link
              key={job.id}
              to={`/jobs/${job.id}`}
              className="glass-card-hover p-6 group animate-slide-up"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-white group-hover:text-primary-400 transition-colors line-clamp-2">
                  {job.title}
                </h3>
                <svg className="w-5 h-5 text-gray-600 group-hover:text-primary-400 transition-all group-hover:translate-x-1 flex-shrink-0 ml-2 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>

              {job.location && (
                <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-3">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {job.location}
                </div>
              )}

              <p className="text-gray-400 text-sm mb-4 line-clamp-3">{job.description}</p>

              <div className="flex flex-wrap gap-1.5">
                {job.required_skills.split(',').slice(0, 4).map((skill, i) => (
                  <span key={i} className="px-2 py-0.5 text-xs rounded-md bg-primary-500/10 text-primary-400 border border-primary-500/20">
                    {skill.trim()}
                  </span>
                ))}
                {job.required_skills.split(',').length > 4 && (
                  <span className="px-2 py-0.5 text-xs rounded-md bg-white/5 text-gray-500">
                    +{job.required_skills.split(',').length - 4}
                  </span>
                )}
              </div>

              {job.salary_range && (
                <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                  <span className="text-sm text-emerald-400 font-medium">{job.salary_range}</span>
                  {job.experience_required && (
                    <span className="text-xs text-gray-500">{job.experience_required}</span>
                  )}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-10">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary !px-3 !py-2 disabled:opacity-30">
            ← Prev
          </button>
          {[...Array(Math.min(5, totalPages))].map((_, i) => {
            const p = i + 1;
            return (
              <button key={p} onClick={() => setPage(p)} className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${page === p ? 'bg-primary-600 text-white shadow-glow' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
                {p}
              </button>
            );
          })}
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary !px-3 !py-2 disabled:opacity-30">
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
