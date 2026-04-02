import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { Event } from '../types';

interface EventCardProps {
  event: Event;
}

const categoryColors: Record<string, string> = {
  Hackathon: 'bg-purple-100 text-purple-800',
  Workshop: 'bg-blue-100 text-blue-800',
  Seminar: 'bg-green-100 text-green-800',
  'Coding Challenge': 'bg-orange-100 text-orange-800',
  'Membership Drive': 'bg-pink-100 text-pink-800',
};

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const imageUrl = event.posterUrl.startsWith('http') 
    ? event.posterUrl 
    : `${API_URL}/${event.posterUrl.replace(/^\//, '')}`;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow group">
      <div className="relative h-48 overflow-hidden">
        <img
          src={imageUrl}
          alt={event.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-3 right-3">
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold shadow-sm ${categoryColors[event.category] || 'bg-slate-100 text-slate-800'}`}>
            {event.category}
          </span>
        </div>
      </div>
      
      <div className="p-5">
        <h3 className="text-lg font-bold text-[#1E293B] mb-3 line-clamp-1">{event.name}</h3>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-slate-500 text-sm">
            <Calendar className="w-4 h-4 mr-2 text-[#6366F1]" />
            <span>{format(new Date(event.date), 'PPP')}</span>
          </div>
          <div className="flex items-center text-slate-500 text-sm">
            <Clock className="w-4 h-4 mr-2 text-[#6366F1]" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center text-slate-500 text-sm">
            <MapPin className="w-4 h-4 mr-2 text-[#6366F1]" />
            <span className="line-clamp-1">{event.venue}</span>
          </div>
        </div>
        
        <Link
          to={`/event/${event._id}`}
          className="w-full flex items-center justify-center space-x-2 py-2.5 bg-slate-50 hover:bg-[#6366F1] hover:text-white text-[#6366F1] rounded-lg font-semibold text-sm transition-all border border-slate-100"
        >
          <span>View Details</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default EventCard;
