import { supabase } from '../lib/supabase';
import type {
  Profile, Chat, ChatMessage, HealthReport,
  Appointment, MedicineReminder, EmergencyContact,
  GovernmentScheme, Notification
} from '../types';

// ── PROFILE ──────────────────────────────────────────────────────────────────
export async function getProfile(): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertProfile(profile: Partial<Profile>): Promise<Profile> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('profiles')
    .upsert({ ...profile, id: user.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ── CHATS ─────────────────────────────────────────────────────────────────────
export async function getChats(): Promise<Chat[]> {
  const { data, error } = await supabase
    .from('chats')
    .select('*')
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createChat(title = 'New Consultation'): Promise<Chat> {
  const { data, error } = await supabase
    .from('chats')
    .insert({ title })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateChat(id: string, updates: Partial<Chat>): Promise<void> {
  const { error } = await supabase.from('chats').update(updates).eq('id', id);
  if (error) throw error;
}

// ── MESSAGES ──────────────────────────────────────────────────────────────────
export async function getChatMessages(chatId: string): Promise<ChatMessage[]> {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('chat_id', chatId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function saveMessage(
  chatId: string,
  role: 'user' | 'assistant' | 'system',
  content: string,
  agentType?: string,
  metadata?: Record<string, unknown>
): Promise<ChatMessage> {
  const { data, error } = await supabase
    .from('chat_messages')
    .insert({ chat_id: chatId, role, content, agent_type: agentType, metadata })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ── HEALTH REPORTS ────────────────────────────────────────────────────────────
export async function getHealthReports(): Promise<HealthReport[]> {
  const { data, error } = await supabase
    .from('health_reports')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createHealthReport(report: Partial<HealthReport>): Promise<HealthReport> {
  const { data, error } = await supabase
    .from('health_reports')
    .insert(report)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getHealthReport(id: string): Promise<HealthReport | null> {
  const { data, error } = await supabase
    .from('health_reports')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ── APPOINTMENTS ──────────────────────────────────────────────────────────────
export async function getAppointments(): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .order('appointment_date', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createAppointment(appt: Omit<Appointment, 'id' | 'user_id' | 'created_at'>): Promise<Appointment> {
  const { data, error } = await supabase
    .from('appointments')
    .insert(appt)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateAppointment(id: string, updates: Partial<Appointment>): Promise<void> {
  const { error } = await supabase.from('appointments').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deleteAppointment(id: string): Promise<void> {
  const { error } = await supabase.from('appointments').delete().eq('id', id);
  if (error) throw error;
}

// ── MEDICINE REMINDERS ────────────────────────────────────────────────────────
export async function getMedicineReminders(): Promise<MedicineReminder[]> {
  const { data, error } = await supabase
    .from('medicine_reminders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createMedicineReminder(rem: Omit<MedicineReminder, 'id' | 'user_id' | 'created_at'>): Promise<MedicineReminder> {
  const { data, error } = await supabase
    .from('medicine_reminders')
    .insert(rem)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function toggleMedicineReminder(id: string, is_active: boolean): Promise<void> {
  const { error } = await supabase.from('medicine_reminders').update({ is_active }).eq('id', id);
  if (error) throw error;
}

export async function deleteMedicineReminder(id: string): Promise<void> {
  const { error } = await supabase.from('medicine_reminders').delete().eq('id', id);
  if (error) throw error;
}

// ── EMERGENCY CONTACTS ────────────────────────────────────────────────────────
export async function getEmergencyContacts(): Promise<EmergencyContact[]> {
  const { data, error } = await supabase
    .from('emergency_contacts')
    .select('*')
    .order('is_primary', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createEmergencyContact(contact: Omit<EmergencyContact, 'id' | 'user_id' | 'created_at'>): Promise<EmergencyContact> {
  const { data, error } = await supabase
    .from('emergency_contacts')
    .insert(contact)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteEmergencyContact(id: string): Promise<void> {
  const { error } = await supabase.from('emergency_contacts').delete().eq('id', id);
  if (error) throw error;
}

// ── GOVERNMENT SCHEMES ────────────────────────────────────────────────────────
export async function getGovernmentSchemes(category?: string, search?: string): Promise<GovernmentScheme[]> {
  let query = supabase.from('government_schemes').select('*').eq('is_active', true);
  if (category && category !== 'All') query = query.eq('category', category);
  if (search) {
    query = query.or(`name.ilike.%${search}%,short_description.ilike.%${search}%,tags.cs.{${search}}`);
  }
  const { data, error } = await query.order('name');
  if (error) throw error;
  return data ?? [];
}

export async function getBookmarkedSchemes(): Promise<string[]> {
  const { data, error } = await supabase
    .from('bookmarked_schemes')
    .select('scheme_id');
  if (error) throw error;
  return (data ?? []).map((b) => b.scheme_id);
}

export async function toggleSchemeBookmark(schemeId: string, isBookmarked: boolean): Promise<void> {
  if (isBookmarked) {
    const { error } = await supabase.from('bookmarked_schemes').delete().eq('scheme_id', schemeId);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('bookmarked_schemes').insert({ scheme_id: schemeId });
    if (error) throw error;
  }
}

// ── NOTIFICATIONS ─────────────────────────────────────────────────────────────
export async function getNotifications(): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) throw error;
  return data ?? [];
}

export async function markNotificationRead(id: string): Promise<void> {
  const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
  if (error) throw error;
}

export async function markAllNotificationsRead(): Promise<void> {
  const { error } = await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
  if (error) throw error;
}
