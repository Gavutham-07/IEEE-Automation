import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import api from '../services/api';
import { ApiResponse, Event } from '../types';
import { Upload, FileText, Loader2, AlertCircle, CheckCircle2, Info, Play } from 'lucide-react';

const categories = ['Seminar', 'Workshop', 'Hackathon', 'Coding Challenge', 'Membership Drive'];

const UploadPage: React.FC = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [formData, setFormData] = useState<Partial<Event>>({
    name: '',
    date: '',
    time: '',
    venue: '',
    category: 'Seminar',
    posterUrl: '',
    confidence: 0,
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setError(null);
      setSuccess(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png'],
      'application/pdf': ['.pdf'],
    },
    multiple: false,
  } as any);

  const handleExtract = async () => {
    if (!file) return;

    setExtracting(true);
    setError(null);
    setSuccess(null);

    // DEMO MODE: Simulate extraction for Person 1 testing
    if (isDemoMode) {
      setTimeout(() => {
        setFormData({
          name: 'IEEE Tech Workshop 2024',
          date: '2024-05-15',
          time: '10:30 AM',
          venue: 'Main Auditorium, Block C',
          category: 'Workshop',
          posterUrl: preview || '',
          confidence: 92,
        });
        setSuccess('DEMO: Data simulated successfully!');
        setExtracting(false);
      }, 1500);
      return;
    }

    // REAL MODE: Call Person 2's Backend
    const uploadData = new FormData();
    uploadData.append('poster', file);

    try {
      const response = await api.post<ApiResponse<Event>>('/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        const extracted = response.data.data;
        setFormData({
          ...extracted,
          date: extracted.date ? new Date(extracted.date).toISOString().split('T')[0] : '',
        });
        setSuccess('Data extracted successfully! Please review and confirm.');
      } else {
        setError(response.data.error || 'Failed to extract data. Is the backend running?');
      }
    } catch (err: any) {
      console.error('Extraction error:', err);
      setError('Connection Error: Could not reach the backend API. Ensure Person 2 has started the server.');
    } finally {
      setExtracting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // In Demo Mode, we just redirect
    if (isDemoMode) {
      setSaving(true);
      setTimeout(() => {
        navigate('/');
      }, 1000);
      return;
    }

    if (!formData.posterUrl) {
      setError('Please extract data from a poster first.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const response = await api.post<ApiResponse<Event>>('/events', formData);
      if (response.data.success) {
        navigate('/');
      } else {
        setError(response.data.error || 'Failed to save event');
      }
    } catch (err: any) {
      setError('Connection Error: Could not save to database. Is the backend running?');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#1E293B] tracking-tight">
            Upload Event <span className="text-[#6366F1]">Poster</span>
          </h1>
          <p className="text-slate-500 mt-2">Our AI will automatically extract event details for you.</p>
        </div>
        
        {/* Demo Mode Toggle for Person 1 Testing */}
        <button 
          onClick={() => setIsDemoMode(!isDemoMode)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-full text-xs font-bold transition-all border ${
            isDemoMode 
              ? 'bg-amber-100 text-amber-700 border-amber-200 shadow-inner' 
              : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
          }`}
        >
          <Play className={`w-3 h-3 ${isDemoMode ? 'fill-amber-700' : ''}`} />
          <span>{isDemoMode ? 'DEMO MODE ACTIVE' : 'ENABLE DEMO MODE'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left Column: Upload */}
        <div className="space-y-6">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all h-[400px] flex flex-col items-center justify-center ${
              isDragActive ? 'border-[#6366F1] bg-indigo-50' : 'border-slate-200 hover:border-[#6366F1] bg-white'
            }`}
          >
            <input {...getInputProps()} />
            {preview ? (
              <div className="relative w-full h-full">
                <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg" />
                <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                  <p className="text-white font-semibold">Change Image</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-indigo-50 p-4 rounded-full inline-block">
                  <Upload className="w-10 h-10 text-[#6366F1]" />
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-800">Drag & drop or click to select</p>
                  <p className="text-sm text-slate-500">Supports JPG, PNG, and PDF (max 10MB)</p>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleExtract}
            disabled={!file || extracting}
            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center space-x-2 transition-all shadow-lg ${
              !file || extracting
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-[#6366F1] hover:bg-[#4F46E5] text-white shadow-indigo-200'
            }`}
          >
            {extracting ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>{isDemoMode ? 'Simulating...' : 'Extracting Data...'}</span>
              </>
            ) : (
              <>
                <FileText className="w-6 h-6" />
                <span>{isDemoMode ? 'Simulate Extraction' : 'Extract Data'}</span>
              </>
            )}
          </button>

          {error && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
              <div>
                <p className="text-red-700 text-sm font-bold">Error</p>
                <p className="text-red-600 text-xs">{error}</p>
              </div>
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-start space-x-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5" />
              <p className="text-emerald-700 text-sm font-medium">{success}</p>
            </div>
          )}
        </div>

        {/* Right Column: Form */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
            <span className="bg-indigo-100 text-[#6366F1] w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">2</span>
            Event Details
          </h2>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Event Name</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. IEEE Hackathon 2024"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Date</label>
                <input
                  type="date"
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Time</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  placeholder="e.g. 10:00 AM"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Venue</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                placeholder="e.g. Main Auditorium"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Category</label>
              <select
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {formData.confidence !== undefined && formData.confidence > 0 && (
              <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center text-amber-800 font-bold text-sm">
                    <Info className="w-4 h-4 mr-2" />
                    Extraction Confidence
                  </div>
                  <span className={`text-sm font-bold ${formData.confidence > 80 ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {formData.confidence}%
                  </span>
                </div>
                <div className="w-full bg-amber-100 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      formData.confidence > 80 ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${formData.confidence}%` }}
                  ></div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={saving || (!isDemoMode && !formData.posterUrl)}
              className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center space-x-2 transition-all shadow-lg mt-4 ${
                saving || (!isDemoMode && !formData.posterUrl)
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-[#10B981] hover:bg-[#059669] text-white shadow-emerald-200'
              }`}
            >
              {saving ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>Saving Event...</span>
                </>
              ) : (
                <span>Save Event</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UploadPage;
