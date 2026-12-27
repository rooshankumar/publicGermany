import Layout from '@/components/Layout';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

interface LeadRow {
  id: string;
  name: string;
  email: string;
  whatsapp: string | null;
  inquiry_type: string;
  message: string;
  status: string;
  lead_source: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  referral_name: string | null;
  next_followup_at: string | null;
  created_at: string;
}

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
  const { toast } = useToast();

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    const { data, error } = await (supabase as any)
      .from('contact_submissions')
      .select('*')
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
    const { error } = await (supabase as any)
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
          <p className="text-[10px] text-pg-label3">Website, WhatsApp and profile-check enquiries</p>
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
                  <p className="line-clamp-3 whitespace-pre-wrap text-[11px] text-pg-label2">{lead.message}</p>
                  <div className="flex flex-wrap gap-1 text-[9px] text-pg-label3">
                    <Badge variant="outline">{lead.lead_source || 'Website'}</Badge>
                    {lead.referral_name && <Badge variant="outline">Partner: {lead.referral_name}</Badge>}
                    {lead.utm_campaign && <Badge variant="outline">Campaign: {lead.utm_campaign}</Badge>}
                    <span>{new Date(lead.created_at).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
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
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
