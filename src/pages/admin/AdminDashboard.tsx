import Layout from '@/components/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Users, FileText, GraduationCap, CreditCard, TrendingUp, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import UpcomingDeadlineReminders from '@/components/admin/UpcomingDeadlineReminders';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';

interface RevenueRow { amount: number; date: string }

interface DashboardStats {
  totalStudents: number; activeApplications: number; pendingRequests: number; totalRevenue: number;
  recentPayments: any[]; urgentTasks: any[]; pendingPayments: number; receivedPayments: number;
  pendingDocuments: number; recentStudents: any[];
  revenueRows: RevenueRow[]; pendingAmount: number;
}

const buildPeriods = (size: number) => {
  const now = new Date();
  const year = now.getFullYear();
  const monthName = (m: number) => new Date(year, m, 1).toLocaleString('en-US', { month: 'short' });
  const out: { label: string; start: Date; end: Date }[] = [];
  for (let y = year - 1; y <= year; y++) {
    for (let m = 0; m < 12; m += size) {
      const start = new Date(y, m, 1);
      const end = new Date(y, m + size, 1);
      if (start > now) continue;
      out.push({ label: `${monthName(m)}–${monthName(Math.min(m + size - 1, 11))} ${y}`, start, end });
    }
  }
  return out.reverse();
};

const emptyStats: DashboardStats = {totalStudents:0,activeApplications:0,pendingRequests:0,totalRevenue:0,recentPayments:[],urgentTasks:[],pendingPayments:0,receivedPayments:0,pendingDocuments:0,recentStudents:[],revenueRows:[],pendingAmount:0};

const fetchDashboardData = async (): Promise<DashboardStats> => {
    try {
      const nextWeek = new Date(); nextWeek.setDate(nextWeek.getDate() + 7);
      const [studentsCountRes, applicationsCountRes, requestsCountRes, receivedRowsRes, pendingRowsRes, receivedPaymentsCountRes, recentPaymentsRes, urgentAppsRes, pendingDocsRes, recentStudentsRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'student'),
        supabase.from('applications').select('id', { count: 'exact', head: true }).neq('status', 'rejected'),
        supabase.from('service_requests').select('id', { count: 'exact', head: true }).in('status', ['new', 'in_progress']),
        supabase.from('service_payments' as any).select('amount, target_total_amount, paid_at, created_at').eq('status', 'received'),
        supabase.from('service_payments' as any).select('amount, target_total_amount, created_at').eq('status', 'pending'),
        supabase.from('service_payments' as any).select('id', { count: 'exact', head: true }).eq('status', 'received'),
        supabase.from('service_payments' as any).select('id, amount, status, created_at').order('created_at', { ascending: false }).limit(5),
        supabase.from('applications').select('id, university_name, application_end_date, profiles!applications_user_id_fkey(full_name)').lte('application_end_date', nextWeek.toISOString()).neq('status', 'submitted').order('application_end_date', { ascending: true }).limit(5),
        supabase.from('documents' as any).select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('profiles').select('id, full_name, created_at').eq('role', 'student').order('created_at', { ascending: false }).limit(5),
      ]);
      const revenueRows: RevenueRow[] = ((receivedRowsRes.data || []) as any[]).map((p: any) => ({
        amount: Number(p.amount) || 0,
        date: p.paid_at || p.created_at,
      }));
      // Dues = unpaid pending payments + outstanding balance on partially paid records
      let pendingAmount = ((pendingRowsRes.data || []) as any[]).reduce((s: number, p: any) => {
        const target = Number(p.target_total_amount) || 0;
        return s + Math.max(Number(p.amount) || 0, target ? target : 0);
      }, 0);
      pendingAmount += ((receivedRowsRes.data || []) as any[]).reduce((s: number, p: any) => {
        const target = Number(p.target_total_amount) || 0;
        return s + Math.max(0, target - (Number(p.amount) || 0));
      }, 0);
      let totalRevenue = revenueRows.reduce((sum, p) => sum + p.amount, 0);
      try {
        const { data: manualRows } = await (supabase as any).from('manual_payments').select('amount, status, paid_at, created_at');
        for (const p of ((manualRows || []) as any[])) {
          const amt = Number(p?.amount) || 0;
          if (p?.status === 'received') {
            totalRevenue += amt;
            revenueRows.push({ amount: amt, date: p.paid_at || p.created_at });
          } else if (p?.status === 'pending') {
            pendingAmount += amt;
          }
        }
      } catch {}

      // Include verified referral revenue (10% commission of total_fees) + recent commission entries
      let commissionEntries: any[] = [];
      try {
        const { data: verifiedReferrals } = await (supabase as any)
          .from('referrals')
          .select('id, full_name, total_fees, verified_at')
          .eq('verified_by_admin', true)
          .not('verified_at', 'is', null)
          .order('verified_at', { ascending: false })
          .limit(10);
        if (verifiedReferrals) {
          const commissionSum = (verifiedReferrals as any[]).reduce((s: number, r: any) => {
            const numericFee = parseFloat(String(r.total_fees || '0').replace(/[^0-9.-]/g, ''));
            return s + (isNaN(numericFee) ? 0 : numericFee * 0.1);
          }, 0);
          totalRevenue += commissionSum;
          for (const r of (verifiedReferrals as any[])) {
            const fee = parseFloat(String(r.total_fees || '0').replace(/[^0-9.-]/g, ''));
            if (!isNaN(fee) && fee > 0) revenueRows.push({ amount: fee * 0.1, date: r.verified_at });
          }

          commissionEntries = (verifiedReferrals as any[]).map((r: any) => {
            const numericFee = parseFloat(String(r.total_fees || '0').replace(/[^0-9.-]/g, ''));
            const commissionAmount = isNaN(numericFee) ? 0 : Math.round(numericFee * 0.1);
            return {
              id: `comm-${r.id}`,
              amount: commissionAmount,
              full_fees: r.total_fees,
              status: 'commission',
              created_at: r.verified_at,
              full_name: r.full_name,
              type: 'commission',
            };
          }).filter((r: any) => r.amount > 0);
        }
      } catch {}
      // Merge payments + commissions into one sorted feed
      const mergedRecent = [
        ...(recentPaymentsRes.data || []).map((p: any) => ({ ...p, type: 'payment' })),
        ...commissionEntries,
      ].sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5);
      return { totalStudents: studentsCountRes.count || 0, activeApplications: applicationsCountRes.count || 0, pendingRequests: requestsCountRes.count || 0, totalRevenue, recentPayments: mergedRecent, urgentTasks: urgentAppsRes.data || [], pendingPayments: ((pendingRowsRes.data || []) as any[]).length, receivedPayments: receivedPaymentsCountRes.count || 0, pendingDocuments: pendingDocsRes.count || 0, recentStudents: recentStudentsRes.data || [], revenueRows, pendingAmount };
    } catch (error: any) {
      console.error('Error loading dashboard:', error);
      return emptyStats;
    }
  };

const AdminDashboard = () => {
  const [bucketSize, setBucketSize] = useState<4 | 6>(4);
  const [periodKey, setPeriodKey] = useState<string>('all');
  const debounceRef = useRef<number | null>(null);
  const queryClient = useQueryClient();

  const { data: stats = emptyStats } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: fetchDashboardData,
  });

  const scheduleRefresh = () => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    }, 400);
  };

  useEffect(() => {
    const channel = supabase.channel('admin-dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => scheduleRefresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'applications' }, () => scheduleRefresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'service_requests' }, () => scheduleRefresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'service_payments' }, () => scheduleRefresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'referrals' }, () => scheduleRefresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'documents' }, () => scheduleRefresh())
      .subscribe();
    return () => { if (debounceRef.current) window.clearTimeout(debounceRef.current); supabase.removeChannel(channel); };
  }, []);

  const getDaysUntilDeadline = (date: string) => Math.ceil((new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  const periods = buildPeriods(bucketSize);
  const activePeriod = periods.find((p) => p.label === periodKey);
  const shownRevenue = activePeriod
    ? stats.revenueRows.reduce((s, r) => {
        const d = r.date ? new Date(r.date) : null;
        if (!d || isNaN(d.getTime())) return s;
        return d >= activePeriod.start && d < activePeriod.end ? s + r.amount : s;
      }, 0)
    : stats.totalRevenue;


  const SIC = ({ status }: { status: string }) => {
    switch (status?.toLowerCase()) {
      case 'received': return <CheckCircle className="h-3.5 w-3.5 text-success" />;
      case 'pending': return <Clock className="h-3.5 w-3.5 text-warning" />;
      case 'commission': return <TrendingUp className="h-3.5 w-3.5 text-purple-500" />;
      case 'cancelled': return <XCircle className="h-3.5 w-3.5 text-destructive" />;
      default: return <AlertCircle className="h-3.5 w-3.5 text-muted-foreground" />;
    }
  };

  return (
    <Layout>
      <div className="min-h-full bg-white text-slate-900 dark:bg-[#0f0f0f] dark:text-white">
            <div className="space-y-4 p-3 sm:p-5 lg:p-8">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Link to="/admin/students">
                  <Card className="h-full border-slate-200 bg-[#f8fafc] transition-shadow hover:shadow-md dark:border-white/10 dark:bg-[#1a1a1a]">
                    <CardContent className="flex items-center justify-between p-4">
                      <div><p className="text-xs font-medium text-slate-500 dark:text-slate-400">Students</p><p className="mt-1 text-xl font-semibold">{stats.totalStudents}</p></div>
                      <Users className="h-5 w-5 text-[#f97316]" />
                    </CardContent>
                  </Card>
                </Link>
                <Link to="/admin/requests">
                  <Card className="h-full border-slate-200 bg-[#f8fafc] transition-shadow hover:shadow-md dark:border-white/10 dark:bg-[#1a1a1a]">
                    <CardContent className="flex items-center justify-between p-4">
                      <div><p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pending</p><p className="mt-1 text-xl font-semibold">{stats.pendingRequests}</p></div>
                      <GraduationCap className="h-5 w-5 text-[#f97316]" />
                    </CardContent>
                  </Card>
                </Link>
                <Card className="h-full border-slate-200 bg-[#f8fafc] dark:border-white/10 dark:bg-[#1a1a1a]">
                  <CardContent className="p-3.5">
                    <div className="flex items-center justify-between">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Revenue</p>
                        <Link to="/admin/payments"><p className="mt-1 truncate text-lg font-semibold text-[#f97316]">₹{Math.round(shownRevenue).toLocaleString()}</p></Link>
                      </div>
                      <CreditCard className="h-5 w-5 shrink-0 text-[#f97316]" />
                    </div>
                    <p className="mt-0.5 truncate text-[10px] text-slate-500 dark:text-slate-400">₹{Math.round(stats.pendingAmount).toLocaleString()} pending</p>
                    <div className="mt-2 flex gap-1.5">
                      <select aria-label="Bucket size" className="h-6 min-w-0 rounded border border-slate-200 bg-white px-1 text-[10px] dark:border-white/10 dark:bg-[#0f0f0f]" value={bucketSize} onChange={(event) => { setBucketSize(Number(event.target.value) as 4 | 6); setPeriodKey('all'); }}>
                        <option value={4}>4-month</option><option value={6}>6-month</option>
                      </select>
                      <select aria-label="Revenue period" className="h-6 min-w-0 flex-1 rounded border border-slate-200 bg-white px-1 text-[10px] dark:border-white/10 dark:bg-[#0f0f0f]" value={periodKey} onChange={(event) => setPeriodKey(event.target.value)}>
                        <option value="all">All time</option>
                        {periods.map((period) => <option key={period.label} value={period.label}>{period.label}</option>)}
                      </select>
                    </div>
                  </CardContent>
                </Card>
                <Card className="h-full border-slate-200 bg-[#f8fafc] dark:border-white/10 dark:bg-[#1a1a1a]">
                  <CardContent className="flex items-center justify-between p-4">
                    <div><p className="text-xs font-medium text-slate-500 dark:text-slate-400">Docs Pending</p><p className="mt-1 text-xl font-semibold">{stats.pendingDocuments}</p></div>
                    <FileText className="h-5 w-5 text-[#f97316]" />
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
                <Card className="border-slate-200 bg-[#f8fafc] dark:border-white/10 dark:bg-[#1a1a1a]">
                  <CardContent className="p-4 sm:p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10"><AlertCircle className="h-4 w-4 text-[#f97316]" /></div>
                      <div><h2 className="text-sm font-semibold">Action Needed</h2><p className="text-xs text-slate-500 dark:text-slate-400">Time-sensitive work and updates</p></div>
                    </div>
                    <Tabs defaultValue="applications">
                      <TabsList className="grid h-9 w-full grid-cols-3 bg-slate-200/70 dark:bg-white/5">
                        <TabsTrigger value="applications" className="px-1 text-xs">Applications</TabsTrigger>
                        <TabsTrigger value="payments" className="px-1 text-xs">Payments</TabsTrigger>
                        <TabsTrigger value="deadlines" className="px-1 text-xs">Deadlines</TabsTrigger>
                      </TabsList>
                      <TabsContent value="applications" className="mt-3">
                        {stats.urgentTasks.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No urgent applications</p> : (
                          <div className="divide-y divide-slate-200 dark:divide-white/10">
                            {stats.urgentTasks.slice(0, 5).map((app: any) => {
                              const daysLeft = getDaysUntilDeadline(app.application_end_date);
                              return <div key={app.id} className="flex items-center justify-between gap-3 py-3 first:pt-1">
                                <div className="min-w-0"><p className="truncate text-sm font-medium">{app.university_name}</p><p className="truncate text-xs text-slate-500 dark:text-slate-400">{app.profiles?.full_name || 'Unknown'}</p></div>
                                <Badge variant={daysLeft < 0 ? 'destructive' : daysLeft <= 3 ? 'secondary' : 'outline'} className="shrink-0 text-[10px]">{daysLeft < 0 ? 'Overdue' : daysLeft === 0 ? 'Today' : `${daysLeft}d left`}</Badge>
                              </div>;
                            })}
                          </div>
                        )}
                      </TabsContent>
                      <TabsContent value="payments" className="mt-3">
                        {stats.recentPayments.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No recent payments</p> : (
                          <div className="divide-y divide-slate-200 dark:divide-white/10">
                            {stats.recentPayments.slice(0, 5).map((payment: any) => (
                              <div key={payment.id} className="flex items-center justify-between gap-3 py-3 first:pt-1">
                                <div className="flex min-w-0 items-center gap-2"><SIC status={payment.type === 'commission' ? 'commission' : payment.status} /><div className="min-w-0"><p className="truncate text-sm font-medium">₹{payment.amount?.toLocaleString()} {payment.type === 'commission' && <span className="text-xs font-normal text-purple-500">commission</span>}</p><p className="truncate text-xs text-slate-500 dark:text-slate-400">{payment.type === 'commission' ? payment.full_name : new Date(payment.created_at).toLocaleDateString()}</p></div></div>
                                <Badge variant={payment.status === 'received' ? 'default' : payment.type === 'commission' ? 'secondary' : 'outline'} className="shrink-0 text-[10px]">{payment.type === 'commission' ? 'Commission' : payment.status === 'received' ? 'Verified' : payment.status}</Badge>
                              </div>
                            ))}
                          </div>
                        )}
                      </TabsContent>
                      <TabsContent value="deadlines" className="mt-3"><UpcomingDeadlineReminders compact /></TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>

                <Card className="border-slate-200 bg-[#f8fafc] dark:border-white/10 dark:bg-[#1a1a1a]">
                  <CardContent className="p-4 sm:p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10"><Users className="h-4 w-4 text-[#f97316]" /></div><div><h2 className="text-sm font-semibold">Recent Students</h2><p className="text-xs text-slate-500 dark:text-slate-400">Latest sign-ups</p></div></div>
                      <Link to="/admin/students" className="text-xs font-medium text-[#f97316] hover:underline">View all</Link>
                    </div>
                    {stats.recentStudents.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No recent students</p> : (
                      <div className="divide-y divide-slate-200 dark:divide-white/10">
                        {stats.recentStudents.map((student: any) => (
                          <Link key={student.id} to={`/admin/students/${student.id}`} className="flex items-center justify-between gap-3 py-3 first:pt-1 hover:opacity-80">
                            <div className="flex min-w-0 items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500/10"><Users className="h-4 w-4 text-[#f97316]" /></div><div className="min-w-0"><p className="truncate text-sm font-medium">{student.full_name || 'Unknown'}</p><p className="text-xs text-slate-500 dark:text-slate-400">{new Date(student.created_at).toLocaleDateString()}</p></div></div>
                            <Badge variant="outline" className="shrink-0 text-[10px]">New</Badge>
                          </Link>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;