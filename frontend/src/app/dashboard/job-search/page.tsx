'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Search, Briefcase, MapPin, ExternalLink, Loader2, Filter } from 'lucide-react';

export default function JobSearchPage() {
  const [query, setQuery] = useState('');
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await api.get('/resumes/');
      const completedResumes = res.data.filter((r: any) => r.status === 'completed');
      setResumes(completedResumes);
      
      // If there are completed resumes, automatically search using the latest one
      if (completedResumes.length > 0) {
        const latest = completedResumes[0];
        setSelectedResumeId(latest.id.toString());
        handleMatchByResume(latest.id.toString());
      }
    } catch (err) {
      console.error('Failed to fetch resumes');
    }
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setJobs([]); // Clear previous results
    try {
      const res = await api.get(`/jobs/search?query=${encodeURIComponent(query)}`);
      setJobs(res.data);
    } catch (err) {
      alert('Failed to search jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleMatchByResume = async (id?: string) => {
    const resumeId = id || selectedResumeId;
    if (!resumeId) return;

    setLoading(true);
    setJobs([]); // Clear previous results
    try {
      const res = await api.get(`/jobs/search-by-resume/${resumeId}`);
      setJobs(res.data);
      setQuery('Matches from resume');
    } catch (err) {
      alert('Failed to find matching jobs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full">
      <header className="bg-white border-b border-gray-200 p-6">
        <h2 className="text-2xl font-bold text-gray-800">Job Search</h2>
        <p className="text-sm text-gray-500">Find your next opportunity based on your skills</p>
      </header>

      <main className="p-8 max-w-7xl mx-auto space-y-8">
        {/* Search Bar & Filters */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 space-y-6">
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Job title, keywords, or company..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md disabled:bg-indigo-400"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search Jobs'}
            </button>
          </form>

          <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
            <div className="flex items-center text-sm font-medium text-gray-700">
              <Filter className="w-4 h-4 mr-2" /> Match by Resume:
            </div>
            <select
              className="bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5"
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
            >
              <option value="">Select a resume</option>
              {resumes.map((resume) => (
                <option key={resume.id} value={resume.id}>{resume.filename}</option>
              ))}
            </select>
            <button
              onClick={handleMatchByResume}
              disabled={!selectedResumeId || loading}
              className="text-sm font-bold text-indigo-600 hover:text-indigo-700 disabled:text-gray-400 transition-colors"
            >
              Find Matches
            </button>
          </div>
        </div>

        {/* Job Listings */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex flex-col items-center py-20">
              <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
              <p className="text-gray-500 font-medium">Searching for opportunities...</p>
            </div>
          ) : jobs.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {jobs.map((job: any, idx: number) => (
                <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-all group">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden">
                        {job.employer_logo ? (
                          <img src={job.employer_logo} alt={job.employer_name} className="w-full h-full object-contain" />
                        ) : (
                          <Briefcase className="w-6 h-6 text-gray-400" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg group-hover:text-indigo-600 transition-colors">{job.job_title}</h3>
                        <p className="text-gray-600 font-medium">{job.employer_name}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span className="flex items-center"><MapPin className="w-4 h-4 mr-1" /> {job.job_city}, {job.job_country}</span>
                          <span className="flex items-center capitalize"><Briefcase className="w-4 h-4 mr-1" /> {job.job_employment_type.toLowerCase().replace('_', ' ')}</span>
                        </div>
                      </div>
                    </div>
                    <a
                      href={job.job_apply_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-sm font-bold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-lg hover:bg-indigo-100 transition-colors"
                    >
                      Apply Now <ExternalLink className="w-4 h-4 ml-2" />
                    </a>
                  </div>
                  <div className="mt-4">
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {job.job_description}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {job.job_highlights?.Qualifications?.slice(0, 3).map((q: string, i: number) => (
                      <span key={i} className="bg-gray-50 text-gray-600 text-[10px] font-bold px-2 py-1 rounded-md border border-gray-100">{q}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 py-20 flex flex-col items-center">
              <Briefcase className="w-12 h-12 text-gray-300 mb-4" />
              <p className="text-gray-500 font-medium">No jobs found. Try a different search.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
