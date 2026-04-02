import React from 'react';
import { Filter, Calendar as CalendarIcon } from 'lucide-react';

interface FilterPanelProps {
  category: string;
  setCategory: (value: string) => void;
  date: string;
  setDate: (value: string) => void;
}

const categories = ['Seminar', 'Workshop', 'Hackathon', 'Coding Challenge', 'Membership Drive'];

const FilterPanel: React.FC<FilterPanelProps> = ({ category, setCategory, date, setDate }) => {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center">
      <div className="flex items-center space-x-2 text-slate-600 font-medium mr-2">
        <Filter className="w-4 h-4" />
        <span className="text-sm">Filters:</span>
      </div>
      
      <div className="w-full md:w-48">
        <select
          className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 transition-all"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>
      
      <div className="w-full md:w-48 relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <CalendarIcon className="h-4 w-4 text-slate-400" />
        </div>
        <input
          type="date"
          className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block pl-10 p-2.5 transition-all"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      
      {(category || date) && (
        <button
          onClick={() => {
            setCategory('');
            setDate('');
          }}
          className="text-xs font-semibold text-[#6366F1] hover:text-[#4F46E5] transition-colors"
        >
          Clear All
        </button>
      )}
    </div>
  );
};

export default FilterPanel;
