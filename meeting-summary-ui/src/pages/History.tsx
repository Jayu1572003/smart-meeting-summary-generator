import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, Calendar, FileText, ChevronLeft, ChevronRight, Inbox, Eye } from 'lucide-react';
import { getMeetingsHistory, deleteMeeting } from '../services/api';
import type { Meeting } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Skeleton } from '../components/Skeleton';

export const History: React.FC = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const { showToast } = useToast();

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await getMeetingsHistory(search, page, 8);
      setMeetings(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch (error) {
      console.error(error);
      showToast('Failed to fetch meeting history.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHistory();
    }, 300); // debounce input changes

    return () => clearTimeout(timer);
  }, [page, search]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(0);
  };

  const handleDelete = async (id: number, title: string) => {
    if (window.confirm(`Are you sure you want to delete the summary for "${title}"?`)) {
      try {
        await deleteMeeting(id);
        showToast('Meeting summary deleted successfully.', 'success');
        if (meetings.length === 1 && page > 0) {
          setPage(page - 1);
        } else {
          fetchHistory();
        }
      } catch (error) {
        console.error(error);
        showToast('Failed to delete meeting summary.', 'error');
      }
    }
  };

  return (
    <div className="space-y-6 py-4">
      {/* Title section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
            Meeting History
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500">
            {totalElements} total meetings summarized
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 dark:text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search meetings or transcripts..."
            value={search}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-slate-800 dark:text-slate-100 transition-all placeholder-slate-450"
          />
        </div>
      </div>

      {/* History content */}
      {loading && meetings.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-panel p-6 rounded-2xl border border-slate-250/50 dark:border-slate-800/50 space-y-4">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-12 rounded-full" />
                <Skeleton className="h-8 w-16 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : meetings.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-3xl border border-slate-250/50 dark:border-slate-800/50">
          <Inbox className="w-12 h-12 text-slate-400 dark:text-slate-650 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">No summaries found</h3>
          <p className="text-sm text-slate-550 dark:text-slate-400 mb-6">
            {search ? 'Try adjusting your search query.' : 'Scaffold your first summary to get started.'}
          </p>
          {!search && (
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-brand-500/10 cursor-pointer"
            >
              Summarize Meeting
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {meetings.map((meeting) => (
              <div
                key={meeting.id}
                className="group relative flex flex-col justify-between p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl hover:border-brand-500/50 dark:hover:border-brand-500/40 hover:shadow-lg hover:shadow-slate-100/50 dark:hover:shadow-none transition-all duration-300 animate-fade-in"
              >
                <div className="space-y-3">
                  {/* Card Title */}
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-450 line-clamp-1 transition-colors">
                    {meeting.title}
                  </h3>
                  
                  {/* Info Tags */}
                  <div className="flex items-center gap-4 text-slate-450 text-[11px] font-semibold uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(meeting.createdAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      {meeting.actionItems?.length || 0} Actions
                    </span>
                  </div>

                  {/* Agenda snippet */}
                  <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed line-clamp-3">
                    {meeting.agenda || 'No agenda captured.'}
                  </p>
                </div>

                {/* Actions bottom bar */}
                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/40 pt-4 mt-5">
                  <Link
                    to={`/meeting/${meeting.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-800 dark:hover:text-brand-200 transition-colors"
                  >
                    <Eye className="w-4 h-4" /> View Summary
                  </Link>

                  <button
                    onClick={() => handleDelete(meeting.id, meeting.title)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all cursor-pointer"
                    aria-label="Delete summary"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Page {page + 1} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page === totalPages - 1}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
