import axios from 'axios';
import type { Meeting } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const api = {
  /**
   * Start a new meeting analysis pipeline
   */
  async createMeeting(formData: FormData): Promise<{ meeting_id: string; status: string }> {
    const response = await axios.post(`${API_BASE_URL}/api/meetings`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Poll for meeting status and output
   */
  async getMeeting(id: string): Promise<Meeting> {
    const response = await axios.get(`${API_BASE_URL}/api/meetings/${id}`);
    return response.data;
  },

  /**
   * Get all past meetings
   */
  async getAllMeetings(): Promise<{ data: Meeting[]; error: any }> {
    const response = await axios.get(`${API_BASE_URL}/api/meetings`);
    return { data: response.data, error: null };
  },
};
