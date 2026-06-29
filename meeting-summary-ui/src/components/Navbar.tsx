import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sun, Moon, Cpu, History, FileText } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/' || location.pathname.startsWith('/meeting');
    }
    return location.pathname === path;
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-200/50 dark:border-slate-800/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/30">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent">
              SmartSummary
            </span>
          </Link>

          <div className="flex items-center gap-6">
            <Link
              to="/"
              className={`flex items-center gap-1.5 text-sm font-semibold transition-all py-1.5 px-3 rounded-lg ${
                isActive('/')
                  ? 'text-brand-600 bg-brand-50 dark:bg-brand-950/20'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              New Summary
            </Link>
            <Link
              to="/history"
              className={`flex items-center gap-1.5 text-sm font-semibold transition-all py-1.5 px-3 rounded-lg ${
                isActive('/history')
                  ? 'text-brand-600 bg-brand-50 dark:bg-brand-950/20'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <History className="w-4 h-4" />
              History
            </Link>

            <div className="h-5 w-px bg-slate-200 dark:bg-slate-800" />

            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all shadow-inner"
              aria-label="Toggle dark mode"
            >
              {theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
