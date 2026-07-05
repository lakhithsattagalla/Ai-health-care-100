// Core domain types for AI Rural Healthcare Guardian

export type SeverityLevel = 'low' | 'moderate' | 'high' | 'emergency';
export type MessageRole = 'user' | 'assistant' | 'system';
export type AgentType =
  | 'citizen_assistant'
  | 'planning'
  | 'symptom_analysis'
  | 'hospital_finder'
  | 'government_scheme'
  | 'health_education'
  | 'emergency'
  | 'report_generator';

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  state: string | null;
  district: string | null;
  pincode: string | null;
  date_of_birth: string | null;
  gender: 'male' | 'female' | 'other' | null;
  blood_group: string | null;
  allergies: string[] | null;
  chronic_conditions: string[] | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  avatar_url: string | null;
  preferred_language: string;
  created_at: string;
  updated_at: string;
}

export interface Chat {
  id: string;
  user_id: string;
  title: string;
  summary: string | null;
  severity_level: SeverityLevel | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  chat_id: string;
  user_id: string;
  role: MessageRole;
  content: string;
  agent_type: AgentType | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface ProbableCondition {
  name: string;
  probability: number;
  description: string;
  icd_code?: string;
}

export interface HealthReport {
  id: string;
  user_id: string;
  chat_id: string | null;
  title: string;
  symptoms: string[];
  symptom_description: string | null;
  ai_summary: string | null;
  probable_conditions: ProbableCondition[];
  severity_level: SeverityLevel | null;
  confidence_score: number | null;
  recommended_specialist: string | null;
  recommendations: string[];
  nearby_hospitals: NearbyHospital[];
  government_schemes_mentioned: string[] | null;
  risk_factors: string[] | null;
  vital_signs: Record<string, string>;
  location_lat: number | null;
  location_lng: number | null;
  is_emergency: boolean;
  pdf_url: string | null;
  created_at: string;
}

export interface NearbyHospital {
  name: string;
  address: string;
  distance: string;
  phone?: string;
  type: 'government' | 'private' | 'emergency';
  rating?: number;
  open_now?: boolean;
  place_id?: string;
}

export interface Appointment {
  id: string;
  user_id: string;
  doctor_name: string;
  hospital_name: string;
  specialization: string | null;
  appointment_date: string;
  notes: string | null;
  status: 'scheduled' | 'completed' | 'cancelled';
  reminder_sent: boolean;
  created_at: string;
}

export interface MedicineReminder {
  id: string;
  user_id: string;
  medicine_name: string;
  dosage: string;
  frequency: string;
  reminder_times: string[];
  start_date: string;
  end_date: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
}

export interface EmergencyContact {
  id: string;
  user_id: string;
  name: string;
  relationship: string;
  phone: string;
  is_primary: boolean;
  created_at: string;
}

export interface GovernmentScheme {
  id: string;
  name: string;
  short_description: string;
  full_description: string;
  category: string;
  eligibility: string[];
  benefits: string[];
  documents_required: string[];
  application_process: string;
  official_website: string | null;
  helpline: string | null;
  states_applicable: string[];
  max_coverage: string | null;
  is_central: boolean;
  is_active: boolean;
  tags: string[];
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'emergency' | 'reminder';
  is_read: boolean;
  action_url: string | null;
  created_at: string;
}

// Agent response types
export interface AgentResponse {
  agent: AgentType;
  content: string;
  data?: Record<string, unknown>;
  severity?: SeverityLevel;
  isEmergency?: boolean;
  followUpQuestions?: string[];
}

export interface PlannerRequest {
  userMessage: string;
  conversationHistory: ChatMessage[];
  userProfile?: Partial<Profile>;
  location?: { lat: number; lng: number };
}

export interface SymptomAnalysis {
  symptoms: string[];
  probable_conditions: ProbableCondition[];
  severity_level: SeverityLevel;
  confidence_score: number;
  recommended_specialist: string;
  is_emergency: boolean;
  follow_up_questions: string[];
  recommendations: string[];
  risk_factors: string[];
  summary: string;
}
