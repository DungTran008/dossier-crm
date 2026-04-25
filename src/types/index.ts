// ============================================================
// Dossier CRM — TypeScript Type Definitions
// ============================================================

// --- Lead ---
export interface Lead {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  company?: string;
  role?: string;
  source: LeadSource;
  status: LeadStatus;
  notes?: string;
  avatar_url?: string;
  location?: string;
  assigned_to?: string;
  deal_value: number;
  created_at: string;
  updated_at: string;
}

export type LeadStatus = 'new' | 'contacted' | 'consulting' | 'qualified' | 'purchased' | 'lost';
export type LeadSource = 'website' | 'referral' | 'social' | 'direct' | 'facebook';

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'Mới',
  contacted: 'Đã liên hệ',
  consulting: 'Đang tư vấn',
  qualified: 'Đủ điều kiện',
  purchased: 'Đã mua',
  lost: 'Từ chối',
};

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  website: 'Website',
  referral: 'Referral',
  social: 'Social Media',
  direct: 'Direct',
  facebook: 'Facebook',
};

// --- Interaction ---
export interface Interaction {
  id: string;
  lead_id: string;
  type: InteractionType;
  title: string;
  content?: string;
  interaction_date: string;
  duration_minutes?: number;
  created_by?: string;
  created_at: string;
}

export type InteractionType = 'call' | 'chat' | 'meeting' | 'email';

export const INTERACTION_TYPE_LABELS: Record<InteractionType, string> = {
  call: 'Gọi điện',
  chat: 'Nhắn tin',
  meeting: 'Họp mặt',
  email: 'Email',
};

// --- Calendar Event ---
export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  all_day: boolean;
  type: EventType;
  color: string;
  lead_id?: string;
  lead?: Lead;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export type EventType = 'meeting' | 'call' | 'follow-up' | 'deadline' | 'other';

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  meeting: 'Họp mặt',
  call: 'Gọi điện',
  'follow-up': 'Theo dõi',
  deadline: 'Deadline',
  other: 'Khác',
};

export const EVENT_COLORS: Record<EventType, string> = {
  meeting: '#386948',
  call: '#745c27',
  'follow-up': '#665e53',
  deadline: '#a83836',
  other: '#59615a',
};

// --- Profile ---
export interface Profile {
  id: string;
  full_name?: string;
  avatar_url?: string;
  role: 'admin' | 'manager' | 'sales';
  created_at: string;
}

// --- Report helpers ---
export interface PipelineStat {
  status: LeadStatus;
  label: string;
  count: number;
  value: number;
}

export interface SourceStat {
  source: LeadSource;
  label: string;
  count: number;
}

export interface RevenueStat {
  date: string;
  revenue: number;
  deals: number;
}

export interface PerformanceStat {
  user_id: string;
  name: string;
  avatar_url?: string;
  total_leads: number;
  converted: number;
  conversion_rate: number;
  revenue: number;
}
