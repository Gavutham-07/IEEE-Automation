import React from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Calendar } from 'lucide-react';

const Navbar: React.FC = () => {
  return (
    <nav className="bg-[#0F172A] text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2">
            <div className="bg-[#6366F1] p-1.5 rounded-lg">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold leading-none tracking-tight">IEEE CS SRM</span>
              <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Vadapalani Chapter</span>
            </div>
          </Link>

          <div className="flex items-center space-x-4">
            <Link to="/" className="text-slate-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
              Home
            </Link>
            <Link
              to="/upload"
              className="bg-[#6366F1] hover:bg-[#4F46E5] text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center space-x-2 transition-all shadow-md hover:shadow-indigo-500/20"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Upload Poster</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
