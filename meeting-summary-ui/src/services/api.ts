import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface ActionItem {
  owner: string;
  task: string;
  dueDate: string;
}

export interface Meeting {
  id: number;
  title: string;
  transcript: string;
  agenda: string;
  topics: string[];
  decisions: string[];
  actionItems: ActionItem[];
  createdAt: string;
  updatedAt: string;
}

export interface MeetingSummaryRequest {
  title: string;
  transcript: string;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}

export const summarizeMeeting = async (data: MeetingSummaryRequest): Promise<Meeting> => {
  const response = await api.post<Meeting>('/meeting/summarize', data);
  return response.data;
};

export const regenerateActionItems = async (id: number): Promise<Meeting> => {
  const response = await api.post<Meeting>('/meeting/regenerate/action-items', { id });
  return response.data;
};

export const regenerateDecisions = async (id: number): Promise<Meeting> => {
  const response = await api.post<Meeting>('/meeting/regenerate/decisions', { id });
  return response.data;
};

export const getMeetingsHistory = async (
  search = '',
  page = 0,
  size = 10
): Promise<PageResponse<Meeting>> => {
  const response = await api.get<PageResponse<Meeting>>('/meeting', {
    params: { search, page, size },
  });
  return response.data;
};

export const getMeetingById = async (id: number): Promise<Meeting> => {
  const response = await api.get<Meeting>(`/meeting/${id}`);
  return response.data;
};

export const updateMeetingSummary = async (id: number, meeting: Meeting): Promise<Meeting> => {
  const response = await api.put<Meeting>(`/meeting/${id}`, meeting);
  return response.data;
};

export const deleteMeeting = async (id: number): Promise<void> => {
  await api.delete(`/meeting/${id}`);
};

export default api;
