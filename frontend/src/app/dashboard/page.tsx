'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Upload, FileText, Settings, LogOut, CheckCircle, Clock, XCircle, Loader2, LayoutDashboard } from 'lucide-react';
import ProfileForm from './ProfileForm';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [resumes, setResumes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const [activeResumeId, setActiveResumeId] = useState<number | null>(null);
  const pollInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchResumes();
    return () => {
      if (pollInterval.current) clearInterval(pollInterval.current);
    };
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await api.get('/resumes/');
      const resumesData = res.data;
      setResumes(resumesData);
      
      // Auto-fill profile form with the latest completed resume
      const latestCompleted = resumesData.find((r: any) => r.status === 'completed');
      if (latestCompleted && latestCompleted.parsed_data) {
        setProfileData({
          name: latestCompleted.parsed_data.name || '',
          email: latestCompleted.parsed_data.email || '',
          phone: latestCompleted.parsed_data.phone || '',
          skills: latestCompleted.parsed_data.skills || [],
          experience: latestCompleted.parsed_data.experience || [],
          education: latestCompleted.parsed_data.education || [],
        });
      }
    } catch (err) {
      console.error('Failed to fetch resumes');
    } finally {
      setLoading(false);
    }
  };

  const startPolling = (resumeId: number) => {
    setActiveResumeId(resumeId);
    if (pollInterval.current) clearInterval(pollInterval.current);
    
    pollInterval.current = setInterval(async () => {
      try {
        const res = await api.get(`/resumes/${resumeId}`);
        const resume = res.data;
        
        if (resume.status === 'completed') {
          if (pollInterval.current) clearInterval(pollInterval.current);
          setActiveResumeId(null);
          fetchResumes();
          
          // Auto-fill profile form
          if (resume.parsed_data) {
            setProfileData({
              name: resume.parsed_data.name || '',
              email: resume.parsed_data.email || '',
              phone: resume.parsed_data.phone || '',
              skills: resume.parsed_data.skills || [],
              experience: resume.parsed_data.experience || [],
              education: resume.parsed_data.education || [],
            });
          }
        } else if (resume.status === 'failed') {
          if (pollInterval.current) clearInterval(pollInterval.current);
          setActiveResumeId(null);
          fetchResumes();
        }
      } catch (err) {
        if (pollInterval.current) clearInterval(pollInterval.current);
        setActiveResumeId(null);
      }
    }, 2000);
  };

  const handleUpload = async (e: any) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const newResume = res.data;
      setResumes(prev => [newResume, ...prev]);
      
      // If sync parsing completed, update form immediately
      if (newResume.status === 'completed' && newResume.parsed_data) {
        setProfileData({
          name: newResume.parsed_data.name || '',
          email: newResume.parsed_data.email || '',
          phone: newResume.parsed_data.phone || '',
          skills: newResume.parsed_data.skills || [],
          experience: newResume.parsed_data.experience || [],
          education: newResume.parsed_data.education || [],
        });
      } else {
        startPolling(newResume.id);
      }
    } catch (err) {
      alert('Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <header className="bg-white border-b border-gray-200 p-4 flex justify-between items-center sticky top-0 z-10">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">My Profile</h2>
          <p className="text-sm text-gray-500">{user?.email}</p>
        </div>
        <div className="flex gap-4">
          <label className={`cursor-pointer ${isUploading ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'} text-white px-4 py-2 rounded-lg flex items-center shadow-sm transition-all`}>
            {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            {isUploading ? 'Analyzing...' : 'Upload New Resume'}
            <input type="file" className="hidden" onChange={handleUpload} accept=".pdf,.docx" disabled={isUploading} />
          </label>
        </div>
      </header>

      <main className="p-8 max-w-7xl mx-auto space-y-8">
        {/* Profile Section - The Auto-fill Form */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Candidate Information</h3>
            {activeResumeId && (
              <div className="flex items-center text-indigo-600 text-sm font-medium animate-pulse">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                AI is parsing your resume...
              </div>
            )}
          </div>
          <ProfileForm 
            initialData={profileData} 
            resumeId={activeResumeId || resumes.find(r => r.status === 'completed')?.id} 
          />
        </section>

        {/* Recent Resumes Grid */}
        <section>
          <h3 className="text-lg font-semibold mb-6 text-gray-800">Resume History</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resumes.map((resume: any) => (
              <div key={resume.id} className={`bg-white p-6 rounded-xl shadow-sm border ${activeResumeId === resume.id ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-gray-200'} hover:shadow-md transition-all`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <FileText className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div className="flex flex-col items-end">
                    {resume.status === 'completed' ? (
                      <span className="flex items-center text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded-full">
                        <CheckCircle className="w-3 h-3 mr-1" /> Ready
                      </span>
                    ) : resume.status === 'processing' ? (
                      <span className="flex items-center text-xs font-medium text-yellow-700 bg-yellow-50 px-2 py-1 rounded-full">
                        <Clock className="w-3 h-3 mr-1" /> Parsing
                      </span>
                    ) : (
                      <span className="flex items-center text-xs font-medium text-red-700 bg-red-50 px-2 py-1 rounded-full">
                        <XCircle className="w-3 h-3 mr-1" /> Failed
                      </span>
                    )}
                  </div>
                </div>
                <h3 className="font-semibold text-gray-900 truncate" title={resume.filename}>{resume.filename}</h3>
                <p className="text-gray-500 text-xs mt-1">Uploaded {new Date(resume.created_at).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
