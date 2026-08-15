import { TokenResponse, User, Case, LegalDocument, LegalSummary, PriorityScore, ScheduleRecommendationResponse, Hearing, AIRecommendation, AuditLog, DashboardKPIs, AuthConfigResponse } from '../types';

const API_BASE = '/api';

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('justice_token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string> || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (!res.ok) {
      let errDetail = 'API Request Failed';
      try {
        const errJson = await res.json();
        errDetail = errJson.detail || errDetail;
      } catch (e) {
        // ignore
      }
      throw new Error(errDetail);
    }

    return res.json();
  }

  // Auth
  async getAuthConfig(): Promise<AuthConfigResponse> {
    return this.request<AuthConfigResponse>('/auth/config');
  }

  async login(email: string, password: string): Promise<TokenResponse> {
    return this.request<TokenResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(name: string, email: string, password: string, role: string = 'Court Clerk'): Promise<TokenResponse> {
    return this.request<TokenResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role }),
    });
  }

  async verifyEmail(token: string): Promise<{ message: string }> {
    return this.request<{ message: string }>('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    return this.request<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(token: string, new_password: string): Promise<{ message: string }> {
    return this.request<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, new_password }),
    });
  }

  async getMe(): Promise<User> {
    return this.request<User>('/auth/me');
  }

  async logout(): Promise<void> {
    try {
      await this.request<{ message: string }>('/auth/logout', { method: 'POST' });
    } catch {
      // Proceed with client-side logout even if backend call fails
    }
  }

  // Cases
  async getCases(params: Record<string, any> = {}): Promise<{ total: number; page: number; cases: Case[] }> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, String(val));
      }
    });
    return this.request<{ total: number; page: number; cases: Case[] }>(`/cases?${query.toString()}`);
  }

  async getCase(id: string): Promise<Case> {
    return this.request<Case>(`/cases/${id}`);
  }

  async createCase(data: Partial<Case>): Promise<Case> {
    return this.request<Case>('/cases', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCase(id: string, data: Partial<Case>): Promise<Case> {
    return this.request<Case>(`/cases/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Documents
  async uploadDocument(caseId: string, file: File, docType: string): Promise<LegalDocument> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', docType);

    return this.request<LegalDocument>(`/cases/${caseId}/documents`, {
      method: 'POST',
      body: formData,
    });
  }

  async getDocument(docId: string): Promise<LegalDocument> {
    return this.request<LegalDocument>(`/documents/${docId}`);
  }

  // Summaries
  async getSummary(caseId: string): Promise<LegalSummary> {
    return this.request<LegalSummary>(`/cases/${caseId}/summary`);
  }

  async generateSummary(caseId: string): Promise<LegalSummary> {
    return this.request<LegalSummary>(`/cases/${caseId}/summarize`, {
      method: 'POST',
    });
  }

  // Priorities
  async getPriority(caseId: string): Promise<PriorityScore> {
    return this.request<PriorityScore>(`/cases/${caseId}/priority`);
  }

  async calculatePriority(caseId: string, weights?: Record<string, number>): Promise<PriorityScore> {
    return this.request<PriorityScore>(`/cases/${caseId}/priority`, {
      method: 'POST',
      body: JSON.stringify(weights || {}),
    });
  }

  // Hearings & Scheduling
  async recommendSchedule(caseId: string): Promise<ScheduleRecommendationResponse> {
    return this.request<ScheduleRecommendationResponse>(`/cases/${caseId}/schedule/recommend`, {
      method: 'POST',
    });
  }

  async getCaseHearings(caseId: string): Promise<Hearing[]> {
    return this.request<Hearing[]>(`/cases/${caseId}/hearings`);
  }

  // Recommendations & Approval Workflow
  async getRecommendations(caseId: string): Promise<AIRecommendation[]> {
    return this.request<AIRecommendation[]>(`/cases/${caseId}/recommendations`);
  }

  async recommendationAction(recId: string, decision: string, reason?: string, modifiedData?: any): Promise<AIRecommendation> {
    return this.request<AIRecommendation>(`/recommendations/${recId}/action`, {
      method: 'POST',
      body: JSON.stringify({ decision, reason, modified_data: modifiedData }),
    });
  }

  // Dashboard & Admin
  async getDashboardStatistics(): Promise<DashboardKPIs> {
    return this.request<DashboardKPIs>('/dashboard/statistics');
  }

  async getFairnessAudit(): Promise<any> {
    return this.request<any>('/dashboard/fairness-audit');
  }

  async getAuditLogs(params: Record<string, any> = {}): Promise<{ total: number; logs: AuditLog[] }> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null) query.append(key, String(val));
    });
    return this.request<{ total: number; logs: AuditLog[] }>(`/audit-logs?${query.toString()}`);
  }

  async updatePriorityWeights(weights: Record<string, number>): Promise<any> {
    return this.request<any>('/admin/weights', {
      method: 'POST',
      body: JSON.stringify(weights),
    });
  }
}

export const api = new ApiClient();
