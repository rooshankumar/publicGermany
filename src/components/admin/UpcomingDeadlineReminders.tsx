import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Bell, Calendar, User, RefreshCw, Send, Maximize2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface UpcomingReminder {
  id: string;
  university_name: string;
  program_name: string;
  date: string;
  status: string;
  full_name: string;
  user_id: string;
  days_until: number;
  reminder_days: number[];
  type: 'opening' | 'closing';
}

const UpcomingDeadlineReminders = ({ compact = false }: { compact?: boolean }) => {
  const [reminders, setReminders] = useState<UpcomingReminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [fullPreviewOpen, setFullPreviewOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => { fetchUpcomingReminders(); }, []);

  const fetchUpcomingReminders = async () => {
    try {
      setLoading(true);
      const today = new Date();
      const twoWeeksFromNow = new Date();
      twoWeeksFromNow.setDate(twoWeeksFromNow.getDate() + 14);
      const todayStr = today.toISOString().split('T')[0];
      const futureStr = twoWeeksFromNow.toISOString().split('T')[0];

      // Fetch both opening and closing candidates
      const [openingRes, closingRes, sentRes] = await Promise.all([
        supabase.from('applications')
          .select('id, university_name, program_name, application_start_date, application_end_date, status, user_id, profiles!applications_user_id_fkey(full_name)')
          .gte('application_start_date', todayStr)
          .lte('application_start_date', futureStr)
          .neq('status', 'submitted')
          .order('application_start_date', { ascending: true }),
        supabase.from('applications')
          .select('id, university_name, program_name, application_start_date, application_end_date, status, user_id, profiles!applications_user_id_fkey(full_name)')
          .gte('application_end_date', todayStr)
          .lte('application_end_date', futureStr)
          .neq('status', 'submitted')
          .order('application_end_date', { ascending: true }),
        supabase.from('deadline_reminders').select('application_id, day_offset'),
      ]);

      const sentSet = new Set((sentRes.data || []).map((r: any) => `${r.application_id}:${r.day_offset}`));
      const allReminderDays = [14, 10, 7, 5, 2, 1];

      const processApps = (apps: any[], dateField: string, type: 'opening' | 'closing') =>
        (apps || []).filter((a: any) => a[dateField]).map((app: any) => {
          const d = new Date(app[dateField]);
          const daysUntil = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          const pending = allReminderDays.filter(dd => dd >= daysUntil && !sentSet.has(`${app.id}:${dd}`));
          return {
            id: `${app.id}-${type}`,
            university_name: app.university_name,
            program_name: app.program_name,
            date: app[dateField],
            status: app.status,
            full_name: app.profiles?.full_name || 'Unknown',
            user_id: app.user_id,
            days_until: daysUntil,
            reminder_days: pending,
            type,
          } as UpcomingReminder;
        });

      const opening = processApps(openingRes.data || [], 'application_start_date', 'opening');
      const closing = processApps(closingRes.data || [], 'application_end_date', 'closing');
      setReminders([...opening, ...closing].sort((a, b) => a.days_until - b.days_until));
    } catch (error) {
      console.error('Error fetching reminders:', error);
      toast({ title: 'Error', description: 'Failed to fetch upcoming reminders', variant: 'destructive' });
    } finally { setLoading(false); }
  };

  const triggerReminders = async () => {
    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke('remind-deadlines', { body: {} });
      if (error) throw error;
      toast({ title: 'Reminders Sent', description: `Processed: ${data?.processed || 0}, Sent: ${data?.sent || 0}` });
      fetchUpcomingReminders();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to send reminders', variant: 'destructive' });
    } finally { setSending(false); }
  };

  const getDaysLabel = (days: number) => days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `in ${days}d`;
  const getUrgencyVariant = (days: number): "default" | "secondary" | "destructive" | "outline" =>
    days <= 1 ? 'destructive' : days <= 3 ? 'default' : days <= 7 ? 'secondary' : 'outline';

  const openingReminders = reminders.filter(r => r.type === 'opening');
  const closingReminders = reminders.filter(r => r.type === 'closing');

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return dateStr; }
  };

  if (compact) {
    return (
      <div>
        <div className="mb-2 flex items-center justify-end gap-2">
          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={fetchUpcomingReminders} disabled={loading}>
            <RefreshCw className={`mr-1 h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button size="sm" className="h-7 px-2 text-xs" onClick={triggerReminders} disabled={sending}>
            <Send className={`mr-1 h-3.5 w-3.5 ${sending ? 'animate-pulse' : ''}`} />
            Send Now
          </Button>
        </div>
        {loading ? (
          <div className="py-6 text-center text-sm text-muted-foreground">Loading deadlines...</div>
        ) : reminders.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">No upcoming deadlines</div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-white/10">
            {reminders.slice(0, 6).map((reminder) => (
              <div key={reminder.id} className="flex items-center justify-between gap-3 py-3 first:pt-1">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{reminder.full_name}</p>
                  <p className="truncate text-xs text-muted-foreground">{reminder.university_name} · {reminder.type === 'opening' ? 'Opens' : 'Closes'} {formatDate(reminder.date)}</p>
                </div>
                <Badge variant={reminder.days_until <= 1 ? 'destructive' : reminder.days_until <= 3 ? 'default' : 'secondary'} className="shrink-0 text-[10px]">
                  {reminder.days_until <= 0 ? 'Overdue' : getDaysLabel(reminder.days_until)}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const ReminderRow = ({ reminder, detailed = false }: { reminder: UpcomingReminder; detailed?: boolean }) => (
    <div className="flex items-center justify-between p-2 border rounded-lg text-sm">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <User className="h-3 w-3 text-muted-foreground flex-shrink-0" />
          <span className="font-medium truncate">{reminder.full_name}</span>
        </div>
        <div className="text-xs text-muted-foreground truncate">
          {reminder.university_name} • {reminder.program_name}
        </div>
        {detailed && (
          <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
            <Calendar className="h-3 w-3 flex-shrink-0" />
            {reminder.type === 'opening' ? 'Starts' : 'Ends'} {formatDate(reminder.date)}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
        <Badge variant={getUrgencyVariant(reminder.days_until)} className="text-xs">
          {reminder.type === 'opening' ? 'Opens' : 'Closes'} {getDaysLabel(reminder.days_until)}
        </Badge>
        {reminder.reminder_days.length > 0 && (
          <span className="text-xs text-muted-foreground">📧 D-{reminder.reminder_days.join('/')}</span>
        )}
      </div>
    </div>
  );

  const ReminderList = ({ items }: { items: UpcomingReminder[] }) => (
    items.length === 0 ? (
      <div className="text-center py-4 text-muted-foreground text-sm">No upcoming reminders</div>
    ) : (
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {items.slice(0, 8).map((reminder) => (
          <ReminderRow key={reminder.id} reminder={reminder} />
        ))}
        {items.length > 8 && <div className="text-center text-xs text-muted-foreground pt-2">+{items.length - 8} more</div>}
      </div>
    )
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="h-5 w-5 text-primary" />
              Deadline Reminders
            </CardTitle>
            <CardDescription className="text-xs">
              Upcoming alerts (14d) • Auto: D-14/10/7/5/2/1 • Excludes submitted
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setFullPreviewOpen(true)}
              title="Full view"
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={fetchUpcomingReminders} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Button size="sm" onClick={triggerReminders} disabled={sending}>
              <Send className={`h-4 w-4 mr-1 ${sending ? 'animate-pulse' : ''}`} />
              Send Now
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-4 text-muted-foreground text-sm">Loading...</div>
        ) : (
          <Tabs defaultValue="opening" className="w-full">
            <TabsList className="grid w-full grid-cols-2 h-8">
              <TabsTrigger value="opening" className="text-xs">
                📂 Opening ({openingReminders.length})
              </TabsTrigger>
              <TabsTrigger value="closing" className="text-xs">
                🔒 Closing ({closingReminders.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="opening" className="mt-2">
              <ReminderList items={openingReminders} />
            </TabsContent>
            <TabsContent value="closing" className="mt-2">
              <ReminderList items={closingReminders} />
            </TabsContent>
          </Tabs>
        )}
      </CardContent>

      <Dialog open={fullPreviewOpen} onOpenChange={setFullPreviewOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              All Deadline Reminders ({reminders.length})
            </DialogTitle>
            <DialogDescription className="text-xs">
              Opening + Closing • Next 14 days • Auto-sends D-14/10/7/5/2/1 unless already submitted
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-y-auto max-h-[60vh] pr-1">
            {loading ? (
              <div className="text-center py-8 text-muted-foreground text-sm">Loading...</div>
            ) : reminders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">No upcoming reminders in the next 14 days</div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    📂 Opening ({openingReminders.length})
                  </div>
                  {openingReminders.length === 0 ? (
                    <div className="text-xs text-muted-foreground py-1">None</div>
                  ) : (
                    <div className="space-y-2">
                      {openingReminders.map((reminder) => (
                        <ReminderRow key={reminder.id} reminder={reminder} detailed />
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    🔒 Closing ({closingReminders.length})
                  </div>
                  {closingReminders.length === 0 ? (
                    <div className="text-xs text-muted-foreground py-1">None</div>
                  ) : (
                    <div className="space-y-2">
                      {closingReminders.map((reminder) => (
                        <ReminderRow key={reminder.id} reminder={reminder} detailed />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default UpcomingDeadlineReminders;
