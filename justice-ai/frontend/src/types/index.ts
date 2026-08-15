export type UserRole = 'Judge' | 'Court Clerk' | 'Court Administrator' | 'System Administrator';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  court_id?: string;
  avatar_url?: string;
  is_email_verified?: boolean;
  is_active?: boolean;
  last_login_at?: string;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  court_id?: string;
  avatar_url?: string;
  is_email_verified?: boolean;
  is_active?: boolean;
  last_login_at?: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: UserResponse;
}

export interface AuthConfigResponse {
  google_client_id: string;
  demo_mode: boolean;
  email_verification_required: boolean;
}


export interface Party {
  id?: string;
  name: string;
  party_type: string;
}

export interface Case {
  id: string;
  case_number: string;
  title: string;
  case_type: 'Criminal' | 'Civil' | 'Writ' | 'Commercial' | 'Family';
  filing_date: string;
  status: 'Pending' | 'Under Review' | 'Hearing Scheduled' | 'Disposed';
  urgency_level: 'Low' | 'Normal' | 'High' | 'Critical';
  statutory_deadline?: string;
  estimated_duration: number;
  assigned_judge_id?: string;
  priority_score: number;
  priority_status: 'Pending Review' | 'Approved' | 'Overridden';
  created_at: string;
  updated_at: string;
  parties: Party[];
  documents?: LegalDocument[];
}

export interface DocumentPage {
  id: string;
  page_number: number;
  extracted_text?: string;
  ocr_confidence: number;
}

export interface LegalDocument {
  id: string;
  case_id: string;
  filename: string;
  document_type: string;
  file_path: string;
  processing_status: 'Uploaded' | 'Processing' | 'OCR Required' | 'Extracting' | 'Completed' | 'Failed';
  ocr_required: boolean;
  created_at: string;
  pages: DocumentPage[];
}

export interface SummaryCitation {
  id?: string;
  claim_text: string;
  document_id?: string;
  page_number: number;
  paragraph_reference: number;
  source_text: string;
  confidence: number;
  is_verified?: boolean;
  warning?: string;
}

export interface LegalSummary {
  id: string;
  case_id: string;
  document_id?: string;
  summary_text: string;
  confidence: number;
  created_at: string;
  model_version: string;
  citations: SummaryCitation[];
}

export interface PriorityScore {
  id: string;
  case_id: string;
  case_age_score: number;
  urgency_score: number;
  case_type_score: number;
  custom_factor_score: number;
  total_score: number;
  weights_version: string;
  explanation: string;
  created_at: string;
}

export interface Hearing {
  id: string;
  case_id: string;
  judge_id?: string;
  courtroom_id?: string;
  scheduled_date: string;
  start_time: string;
  end_time: string;
  status: string;
  approved_by?: string;
  created_at: string;
}

export interface ScheduleRecommendationOption {
  scheduled_date: string;
  start_time: string;
  end_time: string;
  judge_id?: string;
  courtroom_id?: string;
  courtroom_name?: string;
  judge_name?: string;
  reason: string[];
}

export interface ScheduleRecommendationResponse {
  recommended_slot: ScheduleRecommendationOption;
  alternatives: ScheduleRecommendationOption[];
}

export interface AIRecommendation {
  id: string;
  case_id: string;
  recommendation_type: 'Priority' | 'Schedule' | 'Summary';
  recommendation_data: Record<string, any>;
  confidence: number;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Modified';
  created_at: string;
  reviewed_by?: string;
  reviewed_at?: string;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  entity_type?: string;
  entity_id?: string;
  old_value?: Record<string, any>;
  new_value?: Record<string, any>;
  ip_address?: string;
  created_at: string;
}

export interface DashboardKPIs {
  total_pending_cases: number;
  high_priority_cases: number;
  cases_older_than_5_yrs: number;
  upcoming_hearings: number;
  summaries_generated: number;
  human_approval_rate: number;
  scheduling_conflicts: number;
  case_aging: Record<string, number>;
  cases_by_type: Record<string, number>;
}
