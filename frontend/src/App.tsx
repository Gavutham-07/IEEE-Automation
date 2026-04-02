import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import UploadPage from './pages/UploadPage';
import EventDetailPage from './pages/EventDetailPage';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] font-sans">
        <Navbar />
        <main className="pb-20">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/event/:id" element={<EventDetailPage />} />
          </Routes>
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-t border-slate-100 py-10">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-slate-400 text-sm font-medium">
              © 2026 IEEE Computer Society SRM Vadapalani Chapter. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}
