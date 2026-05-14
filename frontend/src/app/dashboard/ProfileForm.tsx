'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Phone, Code, Briefcase, Plus, X, GraduationCap } from 'lucide-react';
import api from '@/lib/api';

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experience: string[];
  education: string[];
}

interface ProfileFormProps {
  initialData?: Partial<ProfileData>;
  resumeId?: number | null;
}

export default function ProfileForm({ initialData, resumeId }: ProfileFormProps) {
  const [formData, setFormData] = useState<ProfileData>({
    name: '',
    email: '',
    phone: '',
    skills: [],
    experience: [],
    education: [],
  });

  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [newExp, setNewExp] = useState('');
  const [newEdu, setNewEdu] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({
        ...prev,
        ...initialData,
        skills: Array.isArray(initialData.skills) ? initialData.skills : prev.skills,
        experience: Array.isArray(initialData.experience) ? initialData.experience : prev.experience,
        education: Array.isArray(initialData.education) ? initialData.education : prev.education,
      }));
    }
  }, [initialData]);

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData({ ...formData, skills: [...formData.skills, newSkill.trim()] });
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) });
  };

  const addExp = () => {
    if (newExp.trim()) {
      setFormData({ ...formData, experience: [...formData.experience, newExp.trim()] });
      setNewExp('');
    }
  };

  const removeExp = (exp: string) => {
    setFormData({ ...formData, experience: formData.experience.filter(e => e !== exp) });
  };

  const addEdu = () => {
    if (newEdu.trim()) {
      setFormData({ ...formData, education: [...formData.education, newEdu.trim()] });
      setNewEdu('');
    }
  };

  const removeEdu = (edu: string) => {
    setFormData({ ...formData, education: formData.education.filter(e => e !== edu) });
  };

  const handleSave = async () => {
    if (!resumeId) {
      alert('No resume selected to save to');
      return;
    }

    setSaving(true);
    try {
      await api.put(`/resumes/${resumeId}`, {
        parsed_data: formData
      });
      alert('Profile saved successfully!');
    } catch (err) {
      alert('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
        <User className="w-5 h-5 mr-2 text-indigo-600" /> Professional Profile
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700 flex items-center">
            <User className="w-4 h-4 mr-2 text-gray-400" /> Full Name
          </label>
          <input
            type="text"
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-bold text-indigo-900"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="John Doe"
          />
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700 flex items-center">
            <Mail className="w-4 h-4 mr-2 text-gray-400" /> Email Address
          </label>
          <input
            type="email"
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-bold text-indigo-900"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="john@example.com"
          />
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700 flex items-center">
            <Phone className="w-4 h-4 mr-2 text-gray-400" /> Phone Number
          </label>
          <input
            type="text"
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-bold text-indigo-900"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="+1 234 567 890"
          />
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="text-sm font-semibold text-gray-700 flex items-center mb-3">
            <Code className="w-4 h-4 mr-2 text-gray-400" /> Skills & Technologies
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {formData.skills.map((skill) => (
              <span key={skill} className="inline-flex items-center bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium">
                {skill}
                <button onClick={() => removeSkill(skill)} className="ml-2 text-indigo-400 hover:text-indigo-600">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addSkill()}
              placeholder="Add a skill"
            />
            <button onClick={addSkill} className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="text-sm font-semibold text-gray-700 flex items-center mb-3">
              <Briefcase className="w-4 h-4 mr-2 text-gray-400" /> Experience
            </label>
            <div className="space-y-2 mb-3">
              {formData.experience.map((exp, idx) => (
                <div key={idx} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-700">{exp}</span>
                  <button onClick={() => removeExp(exp)} className="text-gray-400 hover:text-red-500">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                value={newExp}
                onChange={(e) => setNewExp(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addExp()}
                placeholder="Add experience"
              />
              <button onClick={addExp} className="p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 flex items-center mb-3">
              <GraduationCap className="w-4 h-4 mr-2 text-gray-400" /> Education
            </label>
            <div className="space-y-2 mb-3">
              {formData.education.map((edu, idx) => (
                <div key={idx} className="flex items-center justify-between bg-blue-50 p-2 rounded-lg border border-blue-100">
                  <span className="text-xs text-blue-800">{edu}</span>
                  <button onClick={() => removeEdu(edu)} className="text-blue-400 hover:text-red-500">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                value={newEdu}
                onChange={(e) => setNewEdu(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addEdu()}
                placeholder="Add education"
              />
              <button onClick={addEdu} className="p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
        <button 
          onClick={handleSave}
          disabled={saving || !resumeId}
          className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg active:scale-95 disabled:bg-indigo-400"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </div>
  );
}
