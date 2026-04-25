import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Lead, Interaction, LeadStatus, LeadSource } from '../types';

interface UseLeadsOptions {
  autoFetch?: boolean;
  pageSize?: number;
}

// Function to map DB row to Lead interface
const mapRowToLead = (row: any): Lead => ({
  id: row.id,
  name: row.full_name || row.name || 'Không xác định',
  phone: row.phone,
  email: row.email,
  company: row.company || null,
  role: row.position || row.role || null,
  source: row.source,
  // Map old DB status to UI status
  status: row.status === 'won' ? 'purchased' : row.status === 'rejected' ? 'lost' : row.status,
  notes: row.notes,
  avatar_url: row.avatar_url || null,
  location: row.location,
  assigned_to: row.owner_id || row.assigned_to || null,
  deal_value: row.deal_value || 0,
  created_at: row.created_at,
  updated_at: row.updated_at,
});

// Function to map Lead to DB row for insert/update
const mapLeadToRow = (lead: Partial<Lead>, user_id?: string) => {
  const row: any = {};
  if (lead.name !== undefined) row.full_name = lead.name;
  if (lead.phone !== undefined) row.phone = lead.phone;
  if (lead.email !== undefined) row.email = lead.email;
  if (lead.role !== undefined) row.position = lead.role;
  if (lead.source !== undefined) row.source = lead.source;
  if (lead.status !== undefined) {
    row.status = lead.status === 'purchased' ? 'won' : lead.status === 'lost' ? 'rejected' : lead.status;
  }
  if (lead.notes !== undefined) row.notes = lead.notes;
  if (lead.location !== undefined) row.location = lead.location;
  if (user_id) row.owner_id = user_id;
  // Note: we don't map deal_value, company, avatar_url as they might not exist in old DB.
  return row;
};

export function useLeads(options: UseLeadsOptions = {}) {
  const { autoFetch = true, pageSize = 20 } = options;
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | ''>('');
  const [sourceFilter, setSourceFilter] = useState<LeadSource | ''>('');

  const fetchLeads = useCallback(async (pageNum = 0) => {
    setLoading(true);
    setError(null);
    if (!isSupabaseConfigured) {
      setLeads([]);
      setTotalCount(0);
      setLoading(false);
      return;
    }
    try {
      let query = supabase
        .from('leads')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(pageNum * pageSize, (pageNum + 1) * pageSize - 1);

      if (searchQuery) {
        query = query.or(`full_name.ilike.%${searchQuery}%,phone.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%`);
      }
      if (statusFilter) {
        const dbStatus = statusFilter === 'purchased' ? 'won' : statusFilter === 'lost' ? 'rejected' : statusFilter;
        query = query.eq('status', dbStatus);
      }
      if (sourceFilter) {
        query = query.eq('source', sourceFilter);
      }

      const { data, error: err, count } = await query;
      if (err) throw err;
      
      setLeads((data || []).map(mapRowToLead));
      setTotalCount(count || 0);
      setPage(pageNum);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, sourceFilter, pageSize]);

  useEffect(() => {
    if (autoFetch) fetchLeads(0);
  }, [autoFetch, fetchLeads]);

  async function getLeadById(id: string): Promise<Lead | null> {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('id', id)
      .single();
    if (error) return null;
    return data ? mapRowToLead(data) : null;
  }

  async function getLeadInteractions(leadId: string): Promise<Interaction[]> {
    const { data } = await supabase
      .from('interactions')
      .select('*')
      .eq('lead_id', leadId)
      .order('created_at', { ascending: false });
    
    return (data || []).map((row: any) => ({
      id: row.id,
      lead_id: row.lead_id,
      type: row.type,
      title: row.title,
      content: row.content,
      interaction_date: row.occurred_at || row.created_at,
      duration_minutes: row.duration_minutes,
      created_by: row.user_id,
      created_at: row.created_at
    }));
  }

  async function createLead(lead: Omit<Lead, 'id' | 'created_at' | 'updated_at'>): Promise<Lead | null> {
    const { data: userAuth } = await supabase.auth.getUser();
    const rowData = mapLeadToRow(lead, userAuth.user?.id);
    const { data, error } = await supabase
      .from('leads')
      .insert(rowData)
      .select()
      .single();
    if (error) throw error;
    await fetchLeads(page);
    return data ? mapRowToLead(data) : null;
  }

  async function updateLead(id: string, updates: Partial<Lead>): Promise<Lead | null> {
    const rowData = mapLeadToRow(updates);
    const { data, error } = await supabase
      .from('leads')
      .update({ ...rowData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    await fetchLeads(page);
    return data ? mapRowToLead(data) : null;
  }

  async function deleteLead(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('leads')
      .delete()
      .eq('id', id);
    if (error) throw error;
    await fetchLeads(page);
    return true;
  }

  async function createInteraction(interaction: Omit<Interaction, 'id' | 'created_at'>): Promise<Interaction | null> {
    const { data: userAuth } = await supabase.auth.getUser();
    
    // Map Dossier interaction to DB interaction schema
    const rowData = {
      lead_id: interaction.lead_id,
      user_id: userAuth.user?.id || '',
      type: interaction.type,
      title: interaction.title,
      content: interaction.content || null,
      duration_minutes: interaction.duration_minutes || null,
      occurred_at: interaction.interaction_date || new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('interactions')
      .insert(rowData)
      .select()
      .single();
    if (error) throw error;
    return data as any; // Quick cast since interface might differ
  }

  // Stats for dashboard
  async function getLeadStats() {
    if (!isSupabaseConfigured) return { new: 0, consulting: 0, purchased: 0, lost: 0, totalRevenue: 0 };
    // DO NOT SELECT deal_value as it doesn't exist
    const { data, error } = await supabase.from('leads').select('status');
    if (error || !data) return { new: 0, consulting: 0, purchased: 0, lost: 0, totalRevenue: 0 };

    return {
      new: data.filter((l) => l.status === 'new').length,
      consulting: data.filter((l) => ['consulting', 'contacted', 'qualified'].includes(l.status)).length,
      purchased: data.filter((l) => l.status === 'purchased' || l.status === 'won').length,
      lost: data.filter((l) => l.status === 'lost' || l.status === 'rejected').length,
      totalRevenue: 0, // Since deal_value not available over simple count
    };
  }

  async function getTodayLeads(): Promise<Lead[]> {
    if (!isSupabaseConfigured) return [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { data } = await supabase
      .from('leads')
      .select('*')
      .gte('created_at', today.toISOString())
      .order('created_at', { ascending: false });
    return (data || []).map(mapRowToLead);
  }

  const totalPages = Math.ceil(totalCount / pageSize);

  return {
    leads,
    loading,
    error,
    totalCount,
    totalPages,
    page,
    setPage: (p: number) => fetchLeads(p),
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    sourceFilter,
    setSourceFilter,
    fetchLeads,
    getLeadById,
    getLeadInteractions,
    createLead,
    updateLead,
    deleteLead,
    createInteraction,
    getLeadStats,
    getTodayLeads,
  };
}
