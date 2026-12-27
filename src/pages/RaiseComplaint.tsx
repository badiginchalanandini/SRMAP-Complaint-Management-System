import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { COLLEGE_STRUCTURE } from '../constants';
import { Loader2, Upload } from 'lucide-react';
import { useAuthStore } from '../store/auth';

export default function RaiseComplaint() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form State
  const [school, setSchool] = useState('');
  const [programLevel, setProgramLevel] = useState('');
  const [program, setProgram] = useState('');
  const [specialization, setSpecialization] = useState(user?.department || '');
  const [section, setSection] = useState('N/A');
  const [registrationNumber, setRegistrationNumber] = useState(user?.registrationNumber || '');
  
  useEffect(() => {
    if (user?.role === 'faculty' || user?.role === 'hod') {
      setSchool('SEAS (Engineering and Sciences)'); // Match COLLEGE_STRUCTURE
      setProgramLevel('Staff');
      setProgram(user?.role === 'hod' ? 'HOD' : 'Faculty');
      setSection('Staff');
    }
  }, [user]);
  
  const [block, setBlock] = useState('');
  const [floor, setFloor] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Low');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [media, setMedia] = useState<File | null>(null);

  // AI Validation State
  const [isAiValidating, setIsAiValidating] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const HARSH_WORDS = ["stupid", "worst", "useless", "terrible", "idiot", "hate", "bad", "pathetic"];

  const containsHarshWords = (text: string) => {
    const lowerText = text.toLowerCase();
    return HARSH_WORDS.some(word => lowerText.includes(word));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (containsHarshWords(description)) {
      setAiError("Please use formal and polite language.");
      setIsAiValidating(true);
      try {
        const response = await api.post('/rewrite-complaint', { description });
        setAiSuggestion(response.data.suggestion);
      } catch (err: any) {
        console.error("Failed to get AI suggestion", err);
      } finally {
        setIsAiValidating(false);
      }
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('school', school);
      formData.append('program', program);
      formData.append('specialization', specialization);
      formData.append('section', section);
      formData.append('registrationNumber', registrationNumber);
      formData.append('block', block);
      formData.append('floor', floor);
      formData.append('roomNumber', roomNumber);
      formData.append('category', category);
      formData.append('description', description);
      formData.append('priority', priority);
      formData.append('isAnonymous', isAnonymous.toString());
      
      if (media) {
        formData.append('media', media);
      }

      await api.post('/complaints', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to submit complaint');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
        <div className="bg-indigo-600 px-6 py-4">
          <h2 className="text-xl font-bold text-white">Raise a New Complaint</h2>
          <p className="text-indigo-100 text-sm mt-1">Please provide accurate details to help us resolve the issue quickly.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm border border-red-200">
              {error}
            </div>
          )}

          {/* Academic Details */}
          <section>
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">1. Academic Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">School *</label>
                <select required value={school} onChange={(e) => { setSchool(e.target.value); setProgramLevel(''); setProgram(''); }} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500">
                  <option value="">Select School</option>
                  {Object.keys(COLLEGE_STRUCTURE.schools).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Program Level *</label>
                <select required disabled={!school} value={programLevel} onChange={(e) => { setProgramLevel(e.target.value); setProgram(''); }} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100">
                  <option value="">Select Level</option>
                  {school && Object.keys((COLLEGE_STRUCTURE.schools as any)[school]).map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Program *</label>
                <select required disabled={!programLevel} value={program} onChange={(e) => setProgram(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100">
                  <option value="">Select Program</option>
                  {programLevel && (COLLEGE_STRUCTURE.schools as any)[school][programLevel].map((p: string) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Specialization *</label>
                <input type="text" required value={specialization} onChange={(e) => setSpecialization(e.target.value)} placeholder="e.g., CSE" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Section *</label>
                <input type="text" required value={section} onChange={(e) => setSection(e.target.value)} placeholder="e.g., A" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Registration Number *</label>
                <input type="text" required value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} placeholder="e.g., AP21110010001" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500" />
              </div>
            </div>
          </section>

          {/* Location Details */}
          <section>
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">2. Location Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Block *</label>
                <select required value={block} onChange={(e) => setBlock(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500">
                  <option value="">Select Block</option>
                  {COLLEGE_STRUCTURE.blocks.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Floor *</label>
                <input type="text" required value={floor} onChange={(e) => setFloor(e.target.value)} placeholder="e.g., 3rd" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Room Number *</label>
                <input type="text" required value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} placeholder="e.g., 304" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500" />
              </div>
            </div>
          </section>

          {/* Complaint Details */}
          <section>
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">3. Complaint Details</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                  <select required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500">
                    <option value="">Select Category</option>
                    {COLLEGE_STRUCTURE.categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority *</label>
                  <select required value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500">
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                <textarea 
                  required 
                  rows={4} 
                  value={description} 
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setAiError(null);
                    setAiSuggestion(null);
                  }} 
                  placeholder="Describe the issue in detail..." 
                  className={`w-full border rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                    aiError ? 'border-red-500' : 'border-gray-300'
                  }`}
                ></textarea>

                {isAiValidating && (
                  <div className="mt-2 text-sm text-indigo-600 flex items-center">
                    <Loader2 className="animate-spin h-4 w-4 mr-2" />
                    Generating formal suggestion...
                  </div>
                )}

                {aiError && !isAiValidating && (
                  <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded border border-red-100">
                    {aiError}
                  </div>
                )}
                
                {aiSuggestion && !isAiValidating && (
                  <div className="mt-2 text-sm text-indigo-700 bg-indigo-50 p-3 rounded border border-indigo-100">
                    <p className="font-semibold mb-1">AI Suggested Complaint:</p>
                    <p className="italic">"{aiSuggestion}"</p>
                    <button
                      type="button"
                      onClick={() => {
                        setDescription(aiSuggestion);
                        setAiSuggestion(null);
                        setAiError(null);
                      }}
                      className="mt-2 text-xs bg-indigo-200 hover:bg-indigo-300 text-indigo-800 px-2 py-1 rounded transition-colors"
                    >
                      Accept suggestion
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Proof (Image/Audio/Video)</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                  <div className="space-y-1 text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="flex text-sm text-gray-600 justify-center">
                      <label className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                        <span>Upload a file</span>
                        <input type="file" className="sr-only" onChange={(e) => setMedia(e.target.files?.[0] || null)} accept="image/*,audio/*,video/*" />
                      </label>
                    </div>
                    <p className="text-xs text-gray-500">
                      {media ? media.name : "PNG, JPG, MP4, MP3 up to 10MB"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center">
                <input
                  id="anonymous"
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="anonymous" className="ml-2 block text-sm text-gray-900">
                  Submit anonymously (Your identity will be hidden from technicians and general staff)
                </label>
              </div>
            </div>
          </section>

          <div className="pt-4 border-t border-gray-200 flex justify-end">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="bg-white py-2 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 mr-3"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex justify-center py-2 px-6 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 transition-colors"
            >
              {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
