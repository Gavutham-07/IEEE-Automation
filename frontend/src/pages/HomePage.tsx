import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Event, ApiResponse } from '../types';
import EventCard from '../components/EventCard';
import SearchBar from '../components/SearchBar';
import FilterPanel from '../components/FilterPanel';
import { Loader2, AlertCircle, Calendar } from 'lucide-react';

const HomePage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      if (date) params.append('date', date);

      const response = await api.get<ApiResponse<Event[]>>(`/events?${params.toString()}`);
      if (response.data.success) {
        setEvents(response.data.data);
      } else {
        setError(response.data.error || 'Failed to fetch events');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'An error occurred while fetching events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchEvents();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [search, category, date]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h1 className="text-3xl font-extrabold text-[#1E293B] tracking-tight">
            Upcoming <span className="text-[#6366F1]">Events</span>
          </h1>
          <div className="w-full md:w-96">
            <SearchBar value={search} onChange={setSearch} />
          </div>
        </div>
        
        <FilterPanel
          category={category}
          setCategory={setCategory}
          date={date}
          setDate={setDate}
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Loader2 className="w-12 h-12 text-[#6366F1] animate-spin" />
          <p className="text-slate-500 font-medium">Loading events...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-100 p-6 rounded-xl flex items-center space-x-4">
          <div className="bg-red-100 p-2 rounded-lg">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h3 className="text-red-800 font-bold">Error</h3>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-xl p-20 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="bg-slate-50 p-4 rounded-full mb-4">
            <Calendar className="w-12 h-12 text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">No events found</h3>
          <p className="text-slate-500 max-w-md">
            We couldn't find any events matching your criteria. Try adjusting your filters or search terms.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;
