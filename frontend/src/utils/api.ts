import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  User, 
  JournalEntry, 
  RoleplaySession, 
  GrowthInsights, 
  ApiResponse,
  PaginatedResponse 
} from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token to requests
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle auth errors
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('auth_token');
          window.location.href = '/onboarding';
        }
        return Promise.reject(error);
      }
    );
  }

  private async request<T>(config: any): Promise<T> {
    try {
      const response: AxiosResponse<ApiResponse<T>> = await this.client(config);
      if (response.data.success) {
        return response.data.data as T;
      } else {
        throw new Error(response.data.error || 'API request failed');
      }
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    return this.request({
      method: 'POST',
      url: '/auth/login',
      data: { email, password },
    });
  }

  async register(username: string, email: string, password: string): Promise<{ user: User; token: string }> {
    return this.request({
      method: 'POST',
      url: '/auth/register',
      data: { username, email, password },
    });
  }

  async loginAsGuest(): Promise<{ user: User; token: string }> {
    return this.request({
      method: 'POST',
      url: '/auth/guest',
    });
  }

  async logout(): Promise<void> {
    return this.request({
      method: 'POST',
      url: '/auth/logout',
    });
  }

  async getCurrentUser(): Promise<User> {
    return this.request({
      method: 'GET',
      url: '/auth/me',
    });
  }

  async updateProfile(updates: Partial<User>): Promise<User> {
    return this.request({
      method: 'PATCH',
      url: '/auth/profile',
      data: updates,
    });
  }

  // Journal endpoints
  async createJournalEntry(entry: Partial<JournalEntry>): Promise<JournalEntry> {
    return this.request({
      method: 'POST',
      url: '/journal/entries',
      data: entry,
    });
  }

  async getJournalEntries(page = 1, limit = 20): Promise<PaginatedResponse<JournalEntry>> {
    return this.request({
      method: 'GET',
      url: '/journal/entries',
      params: { page, limit },
    });
  }

  async getJournalEntry(id: string): Promise<JournalEntry> {
    return this.request({
      method: 'GET',
      url: `/journal/entries/${id}`,
    });
  }

  async updateJournalEntry(id: string, updates: Partial<JournalEntry>): Promise<JournalEntry> {
    return this.request({
      method: 'PATCH',
      url: `/journal/entries/${id}`,
      data: updates,
    });
  }

  async deleteJournalEntry(id: string): Promise<void> {
    return this.request({
      method: 'DELETE',
      url: `/journal/entries/${id}`,
    });
  }

  // Voice processing
  async processVoiceRecording(audioBlob: Blob): Promise<{
    transcription: string;
    sentiment: any;
    generatedNarrative: string;
    generatedArt: string;
  }> {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');

    return this.request({
      method: 'POST',
      url: '/journal/process-voice',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  // Doodle processing
  async processDoodle(canvasData: string): Promise<{
    interpretation: string;
    sentiment: any;
    generatedArt: string;
  }> {
    return this.request({
      method: 'POST',
      url: '/journal/process-doodle',
      data: { canvasData },
    });
  }

  // Roleplay endpoints
  async getRoleplayScenarios(): Promise<any[]> {
    return this.request({
      method: 'GET',
      url: '/roleplay/scenarios',
    });
  }

  async createRoleplaySession(scenarioId: string): Promise<RoleplaySession> {
    return this.request({
      method: 'POST',
      url: '/roleplay/sessions',
      data: { scenarioId },
    });
  }

  async sendRoleplayMessage(sessionId: string, message: string): Promise<{
    aiResponse: string;
    feedback?: any;
  }> {
    return this.request({
      method: 'POST',
      url: `/roleplay/sessions/${sessionId}/messages`,
      data: { message },
    });
  }

  async getRoleplaySession(id: string): Promise<RoleplaySession> {
    return this.request({
      method: 'GET',
      url: `/roleplay/sessions/${id}`,
    });
  }

  async getRoleplaySessions(page = 1, limit = 20): Promise<PaginatedResponse<RoleplaySession>> {
    return this.request({
      method: 'GET',
      url: '/roleplay/sessions',
      params: { page, limit },
    });
  }

  // Growth insights
  async getGrowthInsights(period: 'week' | 'month' | 'quarter' = 'month'): Promise<GrowthInsights> {
    return this.request({
      method: 'GET',
      url: '/growth/insights',
      params: { period },
    });
  }

  async exportGrowthStory(format: 'pdf' | 'json' = 'pdf'): Promise<Blob> {
    const response = await this.client.get(`/growth/export?format=${format}`, {
      responseType: 'blob',
    });
    return response.data;
  }

  // Crisis support
  async getCrisisResources(): Promise<any> {
    return this.request({
      method: 'GET',
      url: '/crisis/resources',
    });
  }
}

export const apiClient = new ApiClient();

// Convenience exports for specific API modules
export const authAPI = {
  login: (email: string, password: string) => apiClient.login(email, password),
  register: (username: string, email: string, password: string) => apiClient.register(username, email, password),
  loginAsGuest: () => apiClient.loginAsGuest(),
  logout: () => apiClient.logout(),
  getCurrentUser: () => apiClient.getCurrentUser(),
  updateProfile: (updates: Partial<User>) => apiClient.updateProfile(updates),
};

export const journalAPI = {
  createEntry: (entry: Partial<JournalEntry>) => apiClient.createJournalEntry(entry),
  getEntries: (page?: number, limit?: number) => apiClient.getJournalEntries(page, limit),
  getEntry: (id: string) => apiClient.getJournalEntry(id),
  updateEntry: (id: string, updates: Partial<JournalEntry>) => apiClient.updateJournalEntry(id, updates),
  deleteEntry: (id: string) => apiClient.deleteJournalEntry(id),
  processVoice: (audioBlob: Blob) => apiClient.processVoiceRecording(audioBlob),
  processDoodle: (canvasData: string) => apiClient.processDoodle(canvasData),
};

export const roleplayAPI = {
  getScenarios: () => apiClient.getRoleplayScenarios(),
  createSession: (scenarioId: string) => apiClient.createRoleplaySession(scenarioId),
  sendMessage: (sessionId: string, message: string) => apiClient.sendRoleplayMessage(sessionId, message),
  getSession: (id: string) => apiClient.getRoleplaySession(id),
  getSessions: (page?: number, limit?: number) => apiClient.getRoleplaySessions(page, limit),
};

export const growthAPI = {
  getInsights: (period?: 'week' | 'month' | 'quarter') => apiClient.getGrowthInsights(period),
  exportStory: (format?: 'pdf' | 'json') => apiClient.exportGrowthStory(format),
};

export const crisisAPI = {
  getResources: () => apiClient.getCrisisResources(),
};
