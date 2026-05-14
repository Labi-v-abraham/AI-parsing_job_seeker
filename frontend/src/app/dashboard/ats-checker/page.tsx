'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { ShieldCheck, Upload, Loader2, CheckCircle2, AlertCircle, Lightbulb, FileText, Download } from 'lucide-react';
import { clsx } from 'clsx';

export default function ATSCheckerPage() {
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResume, setSelectedResume] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await api.get('/resumes/');
      const completed = res.data.filter((r: any) => r.status === 'completed');
      setResumes(completed);
      if (completed.length > 0 && !selectedResume) {
        setSelectedResume(completed[0]);
      }
    } catch (err) {
      console.error('Failed to fetch resumes');
    } finally {
      setLoading(false);
    }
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
      // Start polling for this specific resume would be better, 
      // but for simplicity we'll just tell user to wait or refresh
      alert('Resume uploaded and is being processed. Please refresh in a few seconds.');
      fetchResumes();
    } catch (err) {
      alert('Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 border-green-200 bg-green-50';
    if (score >= 50) return 'text-yellow-600 border-yellow-200 bg-yellow-50';
    return 'text-red-600 border-red-200 bg-red-50';
  };

  return (
    <div className="min-h-full">
      <header className="bg-white border-b border-gray-200 p-6 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <ShieldCheck className="w-6 h-6 mr-2 text-indigo-600" /> ATS Checker
          </h2>
          <p className="text-sm text-gray-500">Analyze and optimize your resume for applicant tracking systems</p>
        </div>
        <label className={clsx(
          "cursor-pointer text-white px-6 py-2.5 rounded-xl flex items-center font-bold shadow-md transition-all active:scale-95",
          isUploading ? "bg-indigo-400" : "bg-indigo-600 hover:bg-indigo-700"
        )}>
          {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
          {isUploading ? 'Analyzing...' : 'Analyze New Resume'}
          <input type="file" className="hidden" onChange={handleUpload} accept=".pdf,.docx" disabled={isUploading} />
        </label>
      </header>

      <main className="p-8 max-w-7xl mx-auto">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          </div>
        ) : resumes.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Resume Selection & Score */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Select Resume</h3>
                <div className="space-y-2">
                  {resumes.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setSelectedResume(r)}
                      className={clsx(
                        "w-full flex items-center p-3 rounded-xl border transition-all text-left",
                        selectedResume?.id === r.id 
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600" 
                          : "border-gray-100 hover:border-gray-300 text-gray-600"
                      )}
                    >
                      <FileText className="w-5 h-5 mr-3 flex-shrink-0" />
                      <span className="text-sm font-semibold truncate">{r.filename}</span>
                    </button>
                  ))}
                </div>
              </div>

              {selectedResume && (
                <div className={clsx(
                  "p-8 rounded-2xl border-2 flex flex-col items-center text-center",
                  getScoreColor(selectedResume.parsed_data?.ats_score || 0)
                )}>
                  <span className="text-sm font-bold uppercase tracking-widest mb-2">ATS Score</span>
                  <span className="text-6xl font-black mb-2">{selectedResume.parsed_data?.ats_score || 0}%</span>
                  <p className="text-sm font-medium px-4">
                    {selectedResume.parsed_data?.ats_score >= 80 ? 'Excellent! Your resume is highly ATS-friendly.' : 
                     selectedResume.parsed_data?.ats_score >= 50 ? 'Good, but there is room for improvement.' : 
                     'Critical! Your resume might be filtered out by ATS systems.'}
                  </p>
                </div>
              )}
            </div>

            {/* Right Column: Detailed Feedback */}
            <div className="lg:col-span-2 space-y-6">
              {selectedResume ? (
                <>
                  <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                      <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" /> Improvement Tips
                    </h3>
                    <div className="space-y-4">
                      {selectedResume.parsed_data?.tips?.map((tip: string, i: number) => (
                        <div key={i} className="flex gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                          <AlertCircle className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                          <p className="text-gray-700 font-medium">{tip}</p>
                        </div>
                      ))}
                      {(!selectedResume.parsed_data?.tips || selectedResume.parsed_data?.tips.length === 0) && (
                        <div className="flex gap-4 p-4 rounded-xl bg-green-50 border border-green-100 text-green-700">
                          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                          <p className="font-medium">No major issues detected! Your resume follows most ATS best practices.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Identified Keywords</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedResume.parsed_data?.skills?.map((skill: string) => (
                        <span key={skill} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-bold border border-indigo-100">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 py-20 flex flex-col items-center text-center px-10">
                  <FileText className="w-12 h-12 text-gray-300 mb-4" />
                  <h3 className="text-lg font-bold text-gray-800 mb-2">No Resume Selected</h3>
                  <p className="text-gray-500">Upload or select a resume from the list to see the ATS analysis.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 py-32 flex flex-col items-center text-center">
            <Upload className="w-16 h-16 text-gray-300 mb-6" />
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Ready to check your resume?</h3>
            <p className="text-gray-500 max-w-md mb-8">Upload your resume to get a detailed ATS score and actionable tips to help you land more interviews.</p>
            <label className="cursor-pointer bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg active:scale-95">
              Upload Resume
              <input type="file" className="hidden" onChange={handleUpload} accept=".pdf,.docx" disabled={isUploading} />
            </label>
          </div>
        )}
      </main>
    </div>
  );
}
