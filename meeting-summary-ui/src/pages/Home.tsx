import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Sparkles, FileText, ArrowRight, AlertCircle } from 'lucide-react';
import { summarizeMeeting, type MeetingSummaryRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { SummarySkeleton } from '../components/Skeleton';

export const Home: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<MeetingSummaryRequest>({
    defaultValues: {
      title: '',
      transcript: '',
    },
  });

  const onSubmit = async (data: MeetingSummaryRequest) => {
    setLoading(true);
    try {
      showToast('Analyzing transcript with Gemini AI...', 'info');
      const meeting = await summarizeMeeting(data);
      showToast('Meeting summarized and saved successfully!', 'success');
      reset();
      navigate(`/meeting/${meeting.id}`);
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to summarize meeting. Please check your API key.';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadSampleTranscript = () => {
    reset({
      title: 'Project Kickoff Standup',
      transcript: `Facilitator: Let's start the project kickoff meeting. We need to decide on our stack and launch timeline.
Alice: I suggest we build the backend with Spring Boot and frontend with React. They are reliable and we have the skills.
Bob: Sounds good. I'll configure the PostgreSQL database and write the schema.sql file. I should have it ready by Tuesday.
Alice: Great, I will take the frontend layout. I'll scaffold the Vite app and set up Tailwind CSS by Friday.
Facilitator: Perfect. What is the timeline for the MVP launch?
Bob: I think we can deploy to staging by July 15th if we stay focused.
Facilitator: Let's make that a decision then: MVP launch date is set for July 15th. Alice, please coordinate with Bob on API integrations once the schemas are ready.
Alice: Understood. I'll set up the CORS filters too on Wednesday so we don't have blockages.
Facilitator: Awesome. Thanks everyone. Let's get to work.`
    });
    showToast('Loaded sample standup transcript!', 'info');
  };

  if (loading) {
    return (
      <div className="py-6">
        <SummarySkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
          AI-Powered <span className="bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent">Meeting Summaries</span>
        </h1>
        <p className="text-lg text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
          Convert raw transcripts into structured action items, decisions, agendas, and topics in seconds.
        </p>
      </div>

      {/* Main Input Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/50 dark:border-slate-800/50 transition-all duration-300">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

          {/* Header Actions */}
          <div className="flex justify-between items-center pb-4 border-b border-slate-200/40 dark:border-slate-800/40">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-500" />
              New Meeting Transcript
            </h2>
            <button
              type="button"
              onClick={loadSampleTranscript}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors py-1 px-2.5 rounded-lg bg-brand-50 dark:bg-brand-950/20"
            >
              Load Sample Transcript
            </button>
          </div>

          {/* Meeting Title Input */}
          <div className="space-y-2">
            <label htmlFor="title" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Meeting Title <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              type="text"
              placeholder="e.g. Weekly Standup, Technical Architecture Discussion"
              className={`w-full px-4 py-3 rounded-xl border bg-slate-50/50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${errors.title
                ? 'border-red-500/50 focus:ring-red-500/20 focus:border-red-500'
                : 'border-slate-200 dark:border-slate-800 focus:ring-brand-500/20 focus:border-brand-500'
                }`}
              {...register('title', {
                required: 'Meeting Title is required',
                maxLength: { value: 255, message: 'Title cannot exceed 255 characters' }
              })}
            />
            {errors.title && (
              <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Transcript TextArea */}
          <div className="space-y-2">
            <label htmlFor="transcript" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Meeting Transcript <span className="text-red-500">*</span>
            </label>
            <textarea
              id="transcript"
              rows={12}
              placeholder="Paste raw conversation, dialogue, notes, or transcripts here..."
              className={`w-full px-4 py-3 rounded-xl border bg-slate-50/50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 transition-all font-sans ${errors.transcript
                ? 'border-red-500/50 focus:ring-red-500/20 focus:border-red-500'
                : 'border-slate-200 dark:border-slate-800 focus:ring-brand-500/20 focus:border-brand-500'
                }`}
              {...register('transcript', {
                required: 'Transcript is required',
                minLength: { value: 10, message: 'Transcript must be at least 10 characters long' },
                maxLength: { value: 50000, message: 'Transcript cannot exceed 50,000 characters' }
              })}
            />
            <div className="flex justify-between items-center mt-1">
              {errors.transcript ? (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.transcript.message}
                </p>
              ) : (
                <span className="text-xs text-slate-400 dark:text-slate-500">Min 10 characters</span>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-4 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 hover:shadow-brand-500/30 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Sparkles className="w-5 h-5 text-brand-200 animate-pulse" />
            Generate Summary
            <ArrowRight className="w-5 h-5" />
          </button>

        </form>
      </div>
    </div>
  );
};
