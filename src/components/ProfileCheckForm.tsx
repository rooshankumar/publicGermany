import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { getWhatsAppUrl } from '@/lib/publicLinks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { getLeadAttribution } from '@/lib/leadCapture';

const QUESTIONS = [
  "Your Bachelor's degree and university name?",
  'Your CGPA?',
  'Degree duration - 3 years or 4 years?',
  'Total credits in your degree?',
  'Minimum CGPA needed to pass in your university? Mostly 5, some universities 4.',
  'IELTS score? If not done, write “pending”.',
  'German level? None / A1 / A2 / B1.',
  "Which Master's course do you want in Germany?",
  'APS done? Yes / No / Applied.',
  'Work experience - how many years?',
  'Target intake - Summer 2027 or Winter 2027?',
  'Any backlogs or study gap?',
];

export default function ProfileCheckForm() {
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [answers, setAnswers] = useState<string[]>(() => QUESTIONS.map(() => ''));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [consent, setConsent] = useState(false);
  const { toast } = useToast();
  const answeredCount = answers.filter((answer) => answer.trim()).length;
  const progress = Math.round((answeredCount / QUESTIONS.length) * 100);
  const answersMessage = QUESTIONS.map((question, index) => `${index + 1}. ${question}\n${answers[index]}`).join('\n\n');
  const whatsappMessage = `I would like a free profile check for Germany.\n\n${answersMessage}\n\nMy WhatsApp number: ${whatsapp.trim()}${email.trim() ? `\nMy email: ${email.trim()}` : ''}`;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (answers.some((answer) => !answer.trim()) || !whatsapp.trim() || !consent) return;
    const duplicateKey = `profile-check:${whatsapp.trim().replace(/\D/g, '')}`;
    const lastSubmitted = Number(localStorage.getItem(duplicateKey) || '0');
    if (Date.now() - lastSubmitted < 30 * 60 * 1000) {
      toast({
        title: 'Profile check already submitted',
        description: 'Please wait 30 minutes before submitting again.',
        variant: 'destructive',
      });
      return;
    }
    setSaving(true);
    const attribution = getLeadAttribution();
    const duplicateKey = `profile-check:${whatsapp.trim().replace(/\D/g, '')}`;
    const { error } = await supabase.from('contact_submissions').insert([{
      name: 'Free profile check',
      email: email.trim() || 'profile-check@publicgermany.local',
      inquiry_type: 'free_profile_check',
      subject: 'Free profile check',
      message: `WhatsApp: ${whatsapp.trim()}\n\n${answersMessage}`,
      whatsapp: whatsapp.trim(),
      status: 'New',
      duplicate_key: duplicateKey,
      next_followup_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      profile_check_answers: QUESTIONS.reduce<Record<string, string>>((result, question, index) => {
        result[`q${index + 1}`] = `${question} ${answers[index].trim()}`;
        return result;
      }, {}),
      ...attribution,
    }]);
    setSaving(false);
    if (error) {
      toast({ title: 'Could not save the profile check', description: 'Please continue with WhatsApp instead.', variant: 'destructive' });
      return;
    }
    localStorage.setItem(duplicateKey, Date.now().toString());
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="rounded-[44px] bg-pg-bg2 p-6 sm:p-8">
        <h2 className="text-2xl font-bold">Your next step.</h2>
        <p className="mt-3 text-pg-label2">
          Your profile check is ready. Send it on WhatsApp or create an account when you are ready to continue.
        </p>
        <p className="mt-4 text-sm text-pg-label2">Reply within 24 hours. Nobody can promise an admission or a visa. I plan it properly and do my best.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild className="bg-[#FF6A00] hover:bg-[#D95500]">
            <a href={getWhatsAppUrl(whatsappMessage)} target="_blank" rel="noreferrer">Send answers on WhatsApp</a>
          </Button>
          <Button asChild variant="outline"><Link to="/auth?mode=signup">Create account</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-[44px] border border-pg-sep bg-pg-bg p-5 sm:p-8">
      <div>
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-pg-label2">
          <span>Profile check progress</span>
          <span>{answeredCount} of {QUESTIONS.length}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-pg-bg2">
          <div className="h-full rounded-full bg-pg-accent transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-pg-label">WhatsApp number *
          <Input className="mt-2" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} required />
        </label>
        <label className="text-sm font-medium text-pg-label">Email (optional)
          <Input className="mt-2" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
      </div>
      {QUESTIONS.map((question, index) => (
        <label key={question} className="block text-sm font-medium text-pg-label">
          {index + 1}. {question}
          <Textarea
            className="mt-2"
            rows={2}
            required
            value={answers[index]}
            onChange={(e) => setAnswers((current) => current.map((answer, i) => i === index ? e.target.value : answer))}
          />
        </label>
      ))}
      <p className="text-sm text-pg-label2">Free profile check. No payment. Reply within 24 hours.</p>
      <label className="flex items-start gap-3 text-sm text-pg-label2">
        <Checkbox
          checked={consent}
          onCheckedChange={(checked) => setConsent(checked === true)}
          className="mt-0.5"
          aria-label="Consent to use details for profile check and follow-up"
        />
        <span>I consent to using these details only for my profile check and follow-up.</span>
      </label>
      <Button type="submit" disabled={saving || !consent || answeredCount !== QUESTIONS.length} className="w-full bg-[#FF6A00] hover:bg-[#D95500]">
        {saving ? 'Preparing...' : 'Show my next step'}
      </Button>
    </form>
  );
}
