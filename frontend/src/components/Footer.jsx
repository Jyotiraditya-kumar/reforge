import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (

    <footer className="w-full     py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-6 flex flex-col items-center gap-2">
        <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
          <Link 
            to="/privacy" 
            className="hover:text-blue-600 transition-colors duration-200"
          >
            Privacy Policy
          </Link>
          <span className="h-1 w-1 rounded-full bg-slate-100"></span>
          <Link 
            to="/terms" 
            className="hover:text-blue-600 transition-colors duration-200"
          >
            Terms of Service
          </Link>
        </div>
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">
          © {currentYear} DSA Prep • Built for Mastery
        </p>
      </div>
    </footer>
  );
}