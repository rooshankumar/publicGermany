import Layout from '@/components/Layout';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { PROFILE_CHECK_QUESTIONS } from '@/lib/profileCheckQuestions';
import { Trash2 } from 'lucide-react';

type LeadRow = Database['public']['Tables']['contact_submissions']['Row'] & {
  admin_notes: string | null;
  call_outcome: string | null;
};

const STATUSES = [
  'New',
  'Replied',
  'Profile checked',
  'Call done',
  'Interested',
  'Advance paid',
  'Joined',
  'Lost',
  'Not eligible',
] as const;

export default function AdminLeads() {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [source, setSource] = useState('all');
  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [callOutcomeDraft, setCallOutcomeDraft] = useState('');
  const [savingLeadId, setSavingLeadId] = useState<string | null>(null);
  const [deletingLeadId, setDeletingLeadId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('contact_submissions')
      .select('*')
      .neq('inquiry_type', 'whatsapp_click')
      .order('created_at', { ascending: false })
      .limit(500);
    if (error) {
      toast({ title: 'Could not load leads', description: error.message, variant: 'destructive' });
    } else {
      setLeads((data || []) as LeadRow[]);
    }
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return leads.filter((lead) => {
      if (status !== 'all' && lead.status !== status) return false;
      if (source !== 'all' && (lead.lead_source || 'Website') !== source) return false;
      if (!query) return true;
      return [
        lead.name,
        lead.email,
        lead.whatsapp,
        lead.message,
        lead.referral_name,
        lead.lead_source,
      ].some((value) => value?.toLowerCase().includes(query));
    });
  }, [leads, search, status, source]);

  const sources = useMemo(
    () => Array.from(new Set(leads.map((lead) => lead.lead_source || 'Website'))).sort(),
    [leads],
  );

  const updateStatus = async (lead: LeadRow, nextStatus: string) => {
    const { error } = await supabase
      .from('contact_submissions')
      .update({
        status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', lead.id);
    if (error) {
      toast({ title: 'Could not update lead', description: error.message, variant: 'destructive' });
      return;
    }
    setLeads((current) => current.map((item) => item.id === lead.id ? { ...item, status: nextStatus } : item));
  };

  const editLeadDetails = (lead: LeadRow) => {
    setEditingLeadId(lead.id);
    setNotesDraft(lead.admin_notes || '');
    setCallOutcomeDraft(lead.call_outcome || '');
  };

  const saveLeadDetails = async (lead: LeadRow) => {
    setSavingLeadId(lead.id);
    const updatedDetails = {
      admin_notes: notesDraft.trim() || null,
      call_outcome: callOutcomeDraft.trim() || null,
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase
      .from('contact_submissions')
      .update(updatedDetails)
      .eq('id', lead.id);
    setSavingLeadId(null);
    if (error) {
      toast({ title: 'Could not save lead notes', description: error.message, variant: 'destructive' });
      return;
    }
    setLeads((current) => current.map((item) => item.id === lead.id ? { ...item, ...updatedDetails } : item));
    setEditingLeadId(null);
    toast({ title: 'Lead notes saved' });
  };

  const deleteLead = async (lead: LeadRow) => {
    if (!window.confirm(`Delete the lead from "${lead.name}"? This cannot be undone.`)) return;
    setDeletingLeadId(lead.id);
    const { error } = await supabase
      .from('contact_submissions')
      .delete()
      .eq('id', lead.id);
    setDeletingLeadId(null);
    if (error) {
      toast({ title: 'Could not delete lead', description: error.message, variant: 'destructive' });
      return;
    }
    setLeads((current) => current.filter((item) => item.id !== lead.id));
    if (editingLeadId === lead.id) setEditingLeadId(null);
    if (expandedLeadId === lead.id) setExpandedLeadId(null);
    toast({ title: 'Lead deleted' });
  };

  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weeklyLeads = leads.filter((lead) => new Date(lead.created_at).getTime() >= sevenDaysAgo);
  const joined = weeklyLeads.filter((lead) => lead.status === 'Joined').length;
  const calls = weeklyLeads.filter((lead) => lead.status === 'Call done').length;
  const profileChecks = weeklyLeads.filter((lead) => lead.inquiry_type === 'free_profile_check').length;
  const sourceCounts = useMemo(() => {
    const counts = new Map<string, number>();
    weeklyLeads.forEach((lead) => {
      const name = lead.lead_source || 'Website';
      counts.set(name, (counts.get(name) || 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [weeklyLeads]);

  return (
    <Layout>
      <div className="space-y-3">
        <div>
          <h1 className="text-base font-bold">Lead Management</h1>
          <p className="text-[10px] text-pg-label3">Form enquiries and profile checks. WhatsApp clicks are tracked separately.</p>
        </div>

        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {[
            ['Enquiries', weeklyLeads.length],
            ['Profile checks', profileChecks],
            ['Calls done', calls],
            ['Joined', joined],
          ].map(([label, value]) => (
            <Card key={String(label)} className="shadow-none">
              <CardContent className="p-3">
                <p className="text-[10px] text-pg-label3">{label}</p>
                <p className="mt-1 text-lg font-bold">{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        {sourceCounts.length > 0 && (
          <Card className="shadow-none">
            <CardContent className="p-3">
              <p className="text-[10px] font-semibold text-pg-label">Source-wise enquiries, last 7 days</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {sourceCounts.map(([name, count]) => (
                  <Badge key={name} variant="outline" className="text-[9px]">
                    {name}: {count}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="shadow-none">
          <CardContent className="grid gap-2 p-3 md:grid-cols-3">
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, WhatsApp or message" className="h-8 text-xs" />
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {STATUSES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={source} onValueChange={setSource}>
              <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Source" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sources</SelectItem>
                {sources.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {loading ? (
          <p className="py-8 text-center text-xs text-pg-label3">Loading leads...</p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-xs text-pg-label3">No leads found.</p>
        ) : (
          <div className="divide-y rounded-lg border">
            {filtered.map((lead) => {
              const followupDue = lead.next_followup_at && new Date(lead.next_followup_at).getTime() <= Date.now();
              const profileCheckAnswers = lead.profile_check_answers
                && typeof lead.profile_check_answers === 'object'
                && !Array.isArray(lead.profile_check_answers)
                ? lead.profile_check_answers
                : null;
              const profileCheckResponses = Array.isArray(profileCheckAnswers?.responses)
                ? profileCheckAnswers.responses.map((response) => {
                    if (typeof response !== 'object' || response === null || Array.isArray(response)) return null;
                    const row = response as Record<string, unknown>;
                    return typeof row.label === 'string' && typeof row.answer === 'string'
                      ? { label: row.label, answer: row.answer }
                      : null;
                  }).filter((response): response is { label: string; answer: string } => response !== null)
                : [];
              return (
                <div key={lead.id} className="space-y-2 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold">{lead.name}</p>
                      <p className="mt-0.5 break-words text-[10px] text-pg-label3">
                        {lead.whatsapp || lead.email}
                      </p>
                    </div>
                    {followupDue && <Badge variant="destructive" className="text-[8px]">Follow-up due</Badge>}
                  </div>
                  <div>
                    <p className="line-clamp-3 whitespace-pre-wrap break-words text-[11px] text-pg-label2">{lead.message}</p>
                    <Button
                      type="button"
                      variant="link"
                      className="h-auto p-0 text-[10px] text-[#f97316]"
                      aria-expanded={expandedLeadId === lead.id}
                      onClick={() => setExpandedLeadId((current) => current === lead.id ? null : lead.id)}
                    >
                      {expandedLeadId === lead.id ? 'Show less' : 'View full details'}
                    </Button>
                  </div>
                  {expandedLeadId === lead.id && (
                    <div className="space-y-4 rounded-xl border bg-muted/20 p-3 sm:p-4">
                      <dl className="grid gap-3 text-xs sm:grid-cols-2">
                        <div><dt className="text-muted-foreground">Email</dt><dd className="break-all font-medium">{lead.email || 'Not provided'}</dd></div>
                        <div><dt className="text-muted-foreground">WhatsApp</dt><dd className="break-all font-medium">{lead.whatsapp || 'Not provided'}</dd></div>
                        <div><dt className="text-muted-foreground">Inquiry type</dt><dd className="font-medium">{lead.inquiry_type.replace(/_/g, ' ')}</dd></div>
                        <div><dt className="text-muted-foreground">Subject</dt><dd className="break-words font-medium">{lead.subject || 'Not provided'}</dd></div>
                        <div><dt className="text-muted-foreground">Source</dt><dd className="break-words font-medium">{lead.lead_source || 'Website'}</dd></div>
                        {lead.referral_name && <div><dt className="text-muted-foreground">Referral partner</dt><dd className="break-words font-medium">{lead.referral_name}</dd></div>}
                        {lead.utm_source && <div><dt className="text-muted-foreground">UTM source</dt><dd className="break-words font-medium">{lead.utm_source}</dd></div>}
                        {lead.utm_medium && <div><dt className="text-muted-foreground">UTM medium</dt><dd className="break-words font-medium">{lead.utm_medium}</dd></div>}
                        {lead.utm_campaign && <div><dt className="text-muted-foreground">UTM campaign</dt><dd className="break-words font-medium">{lead.utm_campaign}</dd></div>}
                      </dl>
                      {lead.inquiry_type === 'free_profile_check' && (
                        <section className="space-y-2">
                          <h3 className="text-xs font-semibold">Profile check answers</h3>
                          {typeof profileCheckAnswers?.track === 'string' && (
                            <Badge variant="outline">{profileCheckAnswers.track}</Badge>
                          )}
                          {profileCheckResponses.length > 0
                            ? profileCheckResponses.map((response, index) => (
                                <div key={`${response.label}-${index}`} className="rounded-lg border bg-background p-3">
                                  <p className="text-xs font-medium text-muted-foreground">{response.label}</p>
                                  <p className="mt-1 whitespace-pre-wrap break-words text-sm">{response.answer || 'Not provided'}</p>
                                </div>
                              ))
                            : PROFILE_CHECK_QUESTIONS.map((question, index) => {
                                const answer = profileCheckAnswers?.[`q${index + 1}`];
                                return (
                                  <div key={question.prompt} className="rounded-lg border bg-background p-3">
                                    <p className="text-xs font-medium text-muted-foreground">{question.prompt}</p>
                                    <p className="mt-1 whitespace-pre-wrap break-words text-sm">{typeof answer === 'string' && answer.trim() ? answer : 'Not provided'}</p>
                                  </div>
                                );
                              })}
                          {typeof profileCheckAnswers?.german_grade === 'string' && (
                            <div className="rounded-lg border bg-background p-3">
                              <p className="text-xs font-medium text-muted-foreground">German grade estimate</p>
                              <p className="mt-1 whitespace-pre-wrap break-words text-sm">{profileCheckAnswers.german_grade}</p>
                            </div>
                          )}
                        </section>
                      )}
                      <section className="space-y-2">
                        <h3 className="text-xs font-semibold">{lead.inquiry_type === 'free_profile_check' ? 'Full submission' : 'Message'}</h3>
                        <p className="whitespace-pre-wrap break-words rounded-lg border bg-background p-3 text-sm">{lead.message || 'No message provided'}</p>
                      </section>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1 text-[9px] text-pg-label3">
                    <Badge variant="outline">{lead.lead_source || 'Website'}</Badge>
                    {lead.referral_name && <Badge variant="outline">Partner: {lead.referral_name}</Badge>}
                    {lead.utm_campaign && <Badge variant="outline">Campaign: {lead.utm_campaign}</Badge>}
                    <span>{new Date(lead.created_at).toLocaleString()}</span>
                  </div>
                  {lead.call_outcome && (
                    <p className="whitespace-pre-wrap text-[10px] text-pg-label2">
                      <span className="font-semibold">Call outcome:</span> {lead.call_outcome}
                    </p>
                  )}
                  {lead.admin_notes && (
                    <p className="whitespace-pre-wrap text-[10px] text-pg-label2">
                      <span className="font-semibold">Admin notes:</span> {lead.admin_notes}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <Select value={lead.status || 'New'} onValueChange={(nextStatus) => updateStatus(lead, nextStatus)}>
                      <SelectTrigger className="h-7 w-[150px] text-[10px]"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {STATUSES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    {lead.whatsapp && (
                      <Button asChild size="sm" variant="outline" className="h-7 text-[10px]">
                        <a href={`https://wa.me/${lead.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">Open WhatsApp</a>
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-[10px]"
                      onClick={() => editingLeadId === lead.id ? setEditingLeadId(null) : editLeadDetails(lead)}
                    >
                      {editingLeadId === lead.id ? 'Close notes' : 'Notes / call'}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="h-7 text-[10px]"
                      disabled={deletingLeadId === lead.id}
                      onClick={() => deleteLead(lead)}
                    >
                      <Trash2 className="h-3 w-3" />
                      {deletingLeadId === lead.id ? 'Deleting...' : 'Delete'}
                    </Button>
                  </div>
                  {editingLeadId === lead.id && (
                    <div className="space-y-2 rounded-md border p-3">
                      <label htmlFor={`call-outcome-${lead.id}`} className="text-[10px] font-medium">
                        Call outcome
                      </label>
                      <Input
                        id={`call-outcome-${lead.id}`}
                        value={callOutcomeDraft}
                        onChange={(event) => setCallOutcomeDraft(event.target.value)}
                        placeholder="Add the result or next step from the call"
                        className="h-8 text-xs"
                      />
                      <label htmlFor={`admin-notes-${lead.id}`} className="text-[10px] font-medium">
                        Admin notes
                      </label>
                      <Textarea
                        id={`admin-notes-${lead.id}`}
                        value={notesDraft}
                        onChange={(event) => setNotesDraft(event.target.value)}
                        placeholder="Private notes for the team"
                        rows={3}
                        className="text-xs"
                      />
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          className="h-7 text-[10px]"
                          disabled={savingLeadId === lead.id}
                          onClick={() => saveLeadDetails(lead)}
                        >
                          {savingLeadId === lead.id ? 'Saving...' : 'Save notes'}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
