import { FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Checkbox } from '@/components/ui/checkbox';
import { getWhatsAppUrl } from '@/lib/publicLinks';
import { getLeadAttribution } from '@/lib/leadCapture';

const QUESTIONS = [
  "Your Bachelor's degree and university name?",
  'Your CGPA?',
  'Degree duration - 3 years or 4 years?',
  'Total credits in your degree?',
  'Minimum CGPA needed to pass in your university? Mostly 5, some universities 4.',
  'IELTS score? If not done, write "pending".',
  'German level? None / A1 / A2 / B1.',
  "Which Master's course do you want in Germany?",
  'APS done? Yes / No / Applied.',
  'Work experience - how many years?',
  'Target intake - Summer 2027 or Winter 2027?',
  'Any backlogs or study gap?',
] as const;

export const ContactForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [answers, setAnswers] = useState<string[]>(() => QUESTIONS.map(() => ''));
  const [consent, setConsent] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState('');
  const answeredCount = answers.filter((answer) => answer.trim()).length;
  const progress = Math.round((answeredCount / QUESTIONS.length) * 100);
  const { toast } = useToast();

  const handleSubmit = async (event: FormEvent) => {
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
    setIsSubmitting(true);
    const message = QUESTIONS.map((question, index) => `${index + 1}. ${question}\n${answers[index]}`).join('\n\n');
    const attribution = getLeadAttribution();
    const duplicateKey = `profile-check:${whatsapp.trim().replace(/\D/g, '')}`;
    const { error } = await supabase.from('contact_submissions').insert([{
      name: 'Contact profile check',
      email: email.trim() || 'contact@publicgermany.local',
      inquiry_type: 'free_profile_check',
      subject: 'Free profile check',
      message: `WhatsApp: ${whatsapp.trim()}\n\n${message}`,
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
    setIsSubmitting(false);
    if (error) {
      toast({ title: 'Could not send', description: 'Please try WhatsApp or email instead.', variant: 'destructive' });
      return;
    }
    localStorage.setItem(duplicateKey, Date.now().toString());
    toast({ title: 'Profile check received', description: 'Reply within 24 hours.' });
    setSubmittedMessage(`I would like a free profile check for Germany.\n\n${message}\n\nMy WhatsApp number: ${whatsapp.trim()}${email.trim() ? `\nMy email: ${email.trim()}` : ''}`);
    setWhatsapp('');
    setEmail('');
    setAnswers(QUESTIONS.map(() => ''));
    setConsent(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-[44px] border border-pg-sep bg-pg-bg p-5 sm:p-8">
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
        <div className="space-y-2">
          <Label htmlFor="contact-whatsapp">WhatsApp number *</Label>
          <Input id="contact-whatsapp" value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email (optional)</Label>
          <Input id="contact-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
      </div>
      {QUESTIONS.map((question, index) => (
        <div key={question} className="space-y-2">
          <Label htmlFor={`answer-${index}`}>{index + 1}. {question} *</Label>
          {index === 4 || index === 7 || index === 11 ? (
            <Textarea
              id={`answer-${index}`}
              rows={2}
              required
              value={answers[index]}
              onChange={(event) => setAnswers((current) => current.map((answer, i) => i === index ? event.target.value : answer))}
            />
          ) : (
            <Input
              id={`answer-${index}`}
              required
              value={answers[index]}
              onChange={(event) => setAnswers((current) => current.map((answer, i) => i === index ? event.target.value : answer))}
            />
          )}
        </div>
      ))}
      <p className="text-sm text-pg-label2">Free profile check. No payment. Reply within 24 hours.</p>
      <p className="text-sm text-pg-label2">Nobody can promise an admission or a visa. I plan it properly and do my best.</p>
      <label className="flex items-start gap-3 text-sm text-pg-label2">
        <Checkbox
          checked={consent}
          onCheckedChange={(checked) => setConsent(checked === true)}
          className="mt-0.5"
        />
        <span>I consent to using these details only for my profile check and follow-up.</span>
      </label>
      {submittedMessage && (
        <Button asChild variant="outline" className="w-full">
          <a href={getWhatsAppUrl(submittedMessage)} target="_blank" rel="noreferrer">Send answers on WhatsApp</a>
        </Button>
      )}
      <Button type="submit" disabled={isSubmitting || !consent || answers.some((answer) => !answer.trim())} className="w-full bg-[#FF6A00] hover:bg-[#D95500]">
        {isSubmitting ? 'Sending...' : 'Send free profile check'}
      </Button>
    </form>
  );
};
