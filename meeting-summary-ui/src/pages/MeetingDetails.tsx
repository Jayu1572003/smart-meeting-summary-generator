import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, FileText, Download, RotateCw, Edit3, Check, X, Plus, Trash2, 
  Layers, CheckSquare, ListTodo, AlertCircle 
} from 'lucide-react';
import { 
  getMeetingById, updateMeetingSummary, regenerateActionItems, 
  regenerateDecisions
} from '../services/api';
import type { Meeting, ActionItem } from '../services/api';
import { useToast } from '../context/ToastContext';
import { SummarySkeleton } from '../components/Skeleton';
import { exportSummaryToPDF } from '../utils/pdfExporter';

export const MeetingDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [regenLoading, setRegenLoading] = useState<string | null>(null); // 'actionItems' | 'decisions' | null

  // Editing state variables
  const [editedTitle, setEditedTitle] = useState('');
  const [editedAgenda, setEditedAgenda] = useState('');
  const [editedTopics, setEditedTopics] = useState<string[]>([]);
  const [newTopic, setNewTopic] = useState('');
  const [editedDecisions, setEditedDecisions] = useState<string[]>([]);
  const [newDecision, setNewDecision] = useState('');
  const [editedActionItems, setEditedActionItems] = useState<ActionItem[]>([]);

  const fetchMeeting = async (meetingId: number) => {
    try {
      const data = await getMeetingById(meetingId);
      setMeeting(data);
      initializeEditState(data);
    } catch (error) {
      console.error(error);
      showToast('Failed to load meeting details.', 'error');
      navigate('/history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchMeeting(parseInt(id));
    }
  }, [id]);

  const initializeEditState = (data: Meeting) => {
    setEditedTitle(data.title);
    setEditedAgenda(data.agenda || '');
    setEditedTopics([...data.topics]);
    setEditedDecisions([...data.decisions]);
    setEditedActionItems(data.actionItems.map(item => ({ ...item })));
  };

  const handleCancelEdit = () => {
    if (meeting) {
      initializeEditState(meeting);
    }
    setIsEditing(false);
  };

  const handleSaveChanges = async () => {
    if (!meeting || !id) return;
    
    if (!editedTitle.trim()) {
      showToast('Meeting title is required.', 'warning');
      return;
    }

    const updatedMeeting: Meeting = {
      ...meeting,
      title: editedTitle,
      agenda: editedAgenda,
      topics: editedTopics.filter(t => t.trim() !== ''),
      decisions: editedDecisions.filter(d => d.trim() !== ''),
      actionItems: editedActionItems.filter(item => item.task.trim() !== ''),
    };

    setLoading(true);
    try {
      const saved = await updateMeetingSummary(parseInt(id), updatedMeeting);
      setMeeting(saved);
      initializeEditState(saved);
      setIsEditing(false);
      showToast('Meeting summary saved successfully!', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to save changes.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateActionItems = async () => {
    if (!id) return;
    setRegenLoading('actionItems');
    showToast('Regenerating action items with Gemini AI...', 'info');
    try {
      const updated = await regenerateActionItems(parseInt(id));
      setMeeting(updated);
      initializeEditState(updated);
      showToast('Action items regenerated successfully!', 'success');
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to regenerate action items.';
      showToast(msg, 'error');
    } finally {
      setRegenLoading(null);
    }
  };

  const handleRegenerateDecisions = async () => {
    if (!id) return;
    setRegenLoading('decisions');
    showToast('Regenerating decisions with Gemini AI...', 'info');
    try {
      const updated = await regenerateDecisions(parseInt(id));
      setMeeting(updated);
      initializeEditState(updated);
      showToast('Decisions regenerated successfully!', 'success');
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to regenerate decisions.';
      showToast(msg, 'error');
    } finally {
      setRegenLoading(null);
    }
  };

  // Editing helpers
  const addTopicTag = () => {
    if (newTopic.trim()) {
      setEditedTopics([...editedTopics, newTopic.trim()]);
      setNewTopic('');
    }
  };

  const removeTopicTag = (index: number) => {
    setEditedTopics(editedTopics.filter((_, i) => i !== index));
  };

  const addDecisionItem = () => {
    if (newDecision.trim()) {
      setEditedDecisions([...editedDecisions, newDecision.trim()]);
      setNewDecision('');
    }
  };

  const removeDecisionItem = (index: number) => {
    setEditedDecisions(editedDecisions.filter((_, i) => i !== index));
  };

  const updateDecisionValue = (index: number, val: string) => {
    const updated = [...editedDecisions];
    updated[index] = val;
    setEditedDecisions(updated);
  };

  const addActionItemRow = () => {
    setEditedActionItems([...editedActionItems, { task: '', owner: 'Not Mentioned', dueDate: 'Not Mentioned' }]);
  };

  const removeActionItemRow = (index: number) => {
    setEditedActionItems(editedActionItems.filter((_, i) => i !== index));
  };

  const updateActionItemField = (index: number, field: keyof ActionItem, value: string) => {
    const updated = [...editedActionItems];
    updated[index] = { ...updated[index], [field]: value };
    setEditedActionItems(updated);
  };

  if (loading) {
    return <SummarySkeleton />;
  }

  if (!meeting) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Meeting summary not found</h2>
        <Link to="/history" className="text-brand-600 hover:underline mt-2 inline-block">Go to History</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-4">
      {/* Header Back & Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/50 dark:border-slate-800/50 pb-5">
        <div className="space-y-1">
          <Link to="/history" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to History
          </Link>
          {isEditing ? (
            <input
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 px-3 py-1.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 w-full max-w-lg"
            />
          ) : (
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {meeting.title}
            </h1>
          )}
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Generated on {new Date(meeting.createdAt).toLocaleString()}
          </p>
        </div>

        {/* Global Action Bar */}
        <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
          {isEditing ? (
            <>
              <button
                onClick={handleSaveChanges}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-emerald-500/10 cursor-pointer"
              >
                <Check className="w-4 h-4" /> Save Changes
              </button>
              <button
                onClick={handleCancelEdit}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-200 dark:bg-slate-850 hover:bg-slate-300 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" /> Cancel
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold rounded-xl transition-all cursor-pointer"
              >
                <Edit3 className="w-4 h-4" /> Edit Summary
              </button>
              <button
                onClick={() => exportSummaryToPDF(meeting)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-brand-500/15 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Export PDF
              </button>
            </>
          )}
        </div>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Agenda & Topics */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Agenda Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-250/50 dark:border-slate-800/50 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/40 pb-2.5">
              <FileText className="w-4.5 h-4.5 text-brand-500" />
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Meeting Agenda</h3>
            </div>
            {isEditing ? (
              <textarea
                rows={5}
                value={editedAgenda}
                onChange={(e) => setEditedAgenda(e.target.value)}
                className="w-full text-sm bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-slate-700 dark:text-slate-350"
                placeholder="What was the agenda?"
              />
            ) : (
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-350 whitespace-pre-line">
                {meeting.agenda || 'No agenda captured.'}
              </p>
            )}
          </div>

          {/* Topics Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-250/50 dark:border-slate-800/50 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/40 pb-2.5">
              <Layers className="w-4.5 h-4.5 text-brand-500" />
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Topics Discussed</h3>
            </div>
            
            {isEditing ? (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                    placeholder="Add topic..."
                    className="flex-1 text-sm px-3 py-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-slate-700 dark:text-slate-300"
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTopicTag())}
                  />
                  <button
                    type="button"
                    onClick={addTopicTag}
                    className="p-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {editedTopics.map((topic, i) => (
                    <span 
                      key={i} 
                      className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 bg-brand-50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-350 rounded-full"
                    >
                      {topic}
                      <button type="button" onClick={() => removeTopicTag(i)} className="text-brand-500 hover:text-brand-700">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {meeting.topics && meeting.topics.length > 0 ? (
                  meeting.topics.map((topic, i) => (
                    <span 
                      key={i} 
                      className="text-xs font-semibold px-3 py-1 bg-brand-50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-300 rounded-full"
                    >
                      {topic}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-400 dark:text-slate-500">No topics identified.</span>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Decisions & Action Items */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Decisions Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-250/50 dark:border-slate-800/50 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800/40 pb-2.5">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4.5 h-4.5 text-brand-500" />
                <h3 className="font-bold text-slate-800 dark:text-slate-200">Key Decisions</h3>
              </div>
              
              {!isEditing && (
                <button
                  onClick={handleRegenerateDecisions}
                  disabled={regenLoading !== null}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-800 dark:hover:text-brand-200 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${regenLoading === 'decisions' ? 'animate-spin' : ''}`} />
                  Regenerate Decisions
                </button>
              )}
            </div>

            {regenLoading === 'decisions' ? (
              <div className="py-4 space-y-2">
                <div className="animate-pulse h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                <div className="animate-pulse h-4 bg-slate-200 dark:bg-slate-800 rounded w-11/12" />
              </div>
            ) : isEditing ? (
              <div className="space-y-3">
                {editedDecisions.map((decision, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      value={decision}
                      onChange={(e) => updateDecisionValue(i, e.target.value)}
                      className="flex-1 text-sm px-3 py-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-slate-700 dark:text-slate-350"
                    />
                    <button
                      type="button"
                      onClick={() => removeDecisionItem(i)}
                      className="text-red-500 hover:text-red-700 p-2"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newDecision}
                    onChange={(e) => setNewDecision(e.target.value)}
                    placeholder="Add new decision..."
                    className="flex-1 text-sm px-3 py-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-slate-700 dark:text-slate-300"
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addDecisionItem())}
                  />
                  <button
                    type="button"
                    onClick={addDecisionItem}
                    className="p-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {meeting.decisions && meeting.decisions.length > 0 ? (
                  meeting.decisions.map((decision, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <span className="w-5 h-5 bg-brand-50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-400 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="flex-1">{decision}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-slate-400 dark:text-slate-500">No key decisions identified.</li>
                )}
              </ul>
            )}
          </div>

          {/* Action Items Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-250/50 dark:border-slate-800/50 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800/40 pb-2.5">
              <div className="flex items-center gap-2">
                <ListTodo className="w-4.5 h-4.5 text-brand-500" />
                <h3 className="font-bold text-slate-800 dark:text-slate-200">Action Items Table</h3>
              </div>
              
              {!isEditing && (
                <button
                  onClick={handleRegenerateActionItems}
                  disabled={regenLoading !== null}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-800 dark:hover:text-brand-200 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${regenLoading === 'actionItems' ? 'animate-spin' : ''}`} />
                  Regenerate Action Items
                </button>
              )}
            </div>

            {regenLoading === 'actionItems' ? (
              <div className="py-4 space-y-3">
                <div className="animate-pulse h-8 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                <div className="animate-pulse h-8 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                <div className="animate-pulse h-8 bg-slate-200 dark:bg-slate-800 rounded w-full" />
              </div>
            ) : isEditing ? (
              <div className="space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold">
                        <th className="pb-2 w-1/2">Task Description</th>
                        <th className="pb-2 px-2 w-1/4">Owner</th>
                        <th className="pb-2 px-2 w-1/4">Due Date</th>
                        <th className="pb-2 text-right"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                      {editedActionItems.map((item, idx) => (
                        <tr key={idx} className="group">
                          <td className="py-2 pr-2">
                            <input
                              type="text"
                              value={item.task}
                              onChange={(e) => updateActionItemField(idx, 'task', e.target.value)}
                              placeholder="Task detail..."
                              className="w-full px-2.5 py-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="text"
                              value={item.owner}
                              onChange={(e) => updateActionItemField(idx, 'owner', e.target.value)}
                              className="w-full px-2.5 py-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="text"
                              value={item.dueDate}
                              onChange={(e) => updateActionItemField(idx, 'dueDate', e.target.value)}
                              className="w-full px-2.5 py-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350"
                            />
                          </td>
                          <td className="py-2 text-right">
                            <button
                              type="button"
                              onClick={() => removeActionItemRow(idx)}
                              className="text-red-500 hover:text-red-700 p-1.5"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button
                  type="button"
                  onClick={addActionItemRow}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors py-1.5 px-3 rounded-lg border border-brand-200 dark:border-brand-850 hover:bg-brand-50/50 dark:hover:bg-brand-950/10 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Action Item Row
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200/50 dark:border-slate-800/40">
                <table className="w-full text-left text-sm min-w-[500px]">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200/50 dark:border-slate-800/40 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4 w-1/2">Task</th>
                      <th className="py-3 px-4 w-1/4">Owner</th>
                      <th className="py-3 px-4 w-1/4">Due Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {meeting.actionItems && meeting.actionItems.length > 0 ? (
                      meeting.actionItems.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                          <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-355">{item.task}</td>
                          <td className="py-3.5 px-4">
                            {item.owner !== 'Not Mentioned' ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-400">
                                {item.owner}
                              </span>
                            ) : (
                              <span className="text-slate-400 dark:text-slate-500 italic text-xs">Not Mentioned</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            {item.dueDate !== 'Not Mentioned' ? (
                              <span className="text-slate-600 dark:text-slate-350 text-xs font-semibold">
                                {item.dueDate}
                              </span>
                            ) : (
                              <span className="text-slate-400 dark:text-slate-500 italic text-xs">Not Mentioned</span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="py-6 text-center text-slate-400 dark:text-slate-500">
                          No action items identified.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
