import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Event, ApiResponse } from '../types';
import { Calendar, Clock, MapPin, ArrowLeft, Trash2, Edit, Loader2, AlertCircle, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await api.get<ApiResponse<Event>>(`/events/${id}`);
        if (response.data.success) {
          setEvent(response.data.data);
        } else {
          setError(response.data.error || 'Event not found');
        }
      } catch (err: any) {
        setError(err.response?.data?.error || 'An error occurred while fetching event details');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    setDeleting(true);
    try {
      const response = await api.delete<ApiResponse<any>>(`/events/${id}`);
      if (response.data.success) {
        navigate('/');
      } else {
        alert(response.data.error || 'Failed to delete event');
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'An error occurred while deleting the event');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-4">
        <Loader2 className="w-12 h-12 text-[#6366F1] animate-spin" />
        <p className="text-slate-500 font-medium">Loading event details...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <div className="bg-red-50 border border-red-100 p-8 rounded-2xl text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-red-800 mb-2">Oops! Something went wrong</h3>
          <p className="text-red-600 mb-6">{error || 'Event not found'}</p>
          <Link to="/" className="inline-flex items-center text-[#6366F1] font-bold hover:underline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const imageUrl = event.posterUrl.startsWith('http') 
    ? event.posterUrl 
    : `${API_URL}/${event.posterUrl.replace(/^\//, '')}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-slate-500 hover:text-[#6366F1] font-semibold mb-8 transition-colors group"
      >
        <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Events
      </button>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Left: Poster Image */}
          <div className="bg-slate-50 p-6 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-slate-100">
            <div className="relative group">
              <img
                src={imageUrl}
                alt={event.name}
                className="max-w-full max-h-[600px] rounded-xl shadow-2xl"
                referrerPolicy="no-referrer"
              />
              <a
                href={imageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-4 right-4 bg-white/90 hover:bg-white p-2 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ExternalLink className="w-5 h-5 text-slate-700" />
              </a>
            </div>
          </div>

          {/* Right: Details */}
          <div className="p-8 lg:p-12 flex flex-col">
            <div className="mb-6">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 inline-block ${
                event.category === 'Hackathon' ? 'bg-purple-100 text-purple-800' :
                event.category === 'Workshop' ? 'bg-blue-100 text-blue-800' :
                event.category === 'Seminar' ? 'bg-green-100 text-green-800' :
                event.category === 'Coding Challenge' ? 'bg-orange-100 text-orange-800' :
                'bg-pink-100 text-pink-800'
              }`}>
                {event.category}
              </span>
              <h1 className="text-4xl font-extrabold text-[#1E293B] leading-tight mb-4">{event.name}</h1>
            </div>

            <div className="space-y-6 mb-10">
              <div className="flex items-start">
                <div className="bg-indigo-50 p-3 rounded-xl mr-4">
                  <Calendar className="w-6 h-6 text-[#6366F1]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Date</p>
                  <p className="text-lg font-bold text-slate-800">{format(new Date(event.date), 'EEEE, MMMM do, YYYY')}</p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="bg-indigo-50 p-3 rounded-xl mr-4">
                  <Clock className="w-6 h-6 text-[#6366F1]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Time</p>
                  <p className="text-lg font-bold text-slate-800">{event.time}</p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="bg-indigo-50 p-3 rounded-xl mr-4">
                  <MapPin className="w-6 h-6 text-[#6366F1]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Venue</p>
                  <p className="text-lg font-bold text-slate-800">{event.venue}</p>
                </div>
              </div>
            </div>

            <div className="mt-auto pt-8 border-t border-slate-100 flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => alert('Edit functionality coming soon!')}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl flex items-center justify-center space-x-2 transition-all"
              >
                <Edit className="w-5 h-5" />
                <span>Edit Event</span>
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 font-bold py-3 rounded-xl flex items-center justify-center space-x-2 transition-all"
              >
                {deleting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Trash2 className="w-5 h-5" />
                    <span>Delete Event</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;
