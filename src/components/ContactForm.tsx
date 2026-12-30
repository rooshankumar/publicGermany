import { FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Checkbox } from '@/components/ui/checkbox';
import { getWhatsAppUrl, WHATSAPP_GROUP_INVITE } from '@/lib/publicLinks';
import { getLeadAttribution } from '@/lib/leadCapture';
import {
  DEFAULT_CALLING_CODE,
  formatInternationalPhoneNumber,
  getMaximumNationalNumberLength,
  isValidInternationalPhoneNumber,
  normalizeCallingCode,
  normalizeNationalNumber,
} from '@/lib/phoneNumber';
import { PROFILE_CHECK_QUESTIONS } from '@/lib/profileCheckQuestions';
import { calculateModifiedBavarianGrade, formatGermanGradeEstimate } from '@/lib/germanGrade';

export const ContactForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [callingCode, setCallingCode] = useState(DEFAULT_CALLING_CODE);
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [answers, setAnswers] = useState<string[]>(() => PROFILE_CHECK_QUESTIONS.map(() => ''));
  const [consent, setConsent] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState('');
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const fullWhatsappNumber = formatInternationalPhoneNumber(callingCode, whatsapp);
  const validWhatsapp = isValidInternationalPhoneNumber(callingCode, whatsapp);
  const answeredCount = answers.filter((answer) => answer.trim()).length;
  const progress = Math.round((answeredCount / PROFILE_CHECK_QUESTIONS.length) * 100);
  const germanGrade = calculateModifiedBavarianGrade(answers[1], answers[4]);
  const germanGradeEstimate = formatGermanGradeEstimate(germanGrade);
  const { toast } = useToast();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (answers.some((answer) => !answer.trim()) || !validWhatsapp || !consent) return;
    const duplicateDigits = callingCode === DEFAULT_CALLING_CODE ? whatsapp : fullWhatsappNumber.replace(/\D/g, '');
    const duplicateKey = `profile-check:${duplicateDigits}`;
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
    const message = PROFILE_CHECK_QUESTIONS
      .map(({ prompt }, index) => `${index + 1}. ${prompt}\r\n${answers[index].replace(/\s*\r?\n\s*/g, ' ').trim()}`)
      .join('\r\n');
    const whatsappMessage = `I would like a free profile check for Germany.\r\n\r\n${message}\r\n\r\n${germanGradeEstimate}\r\n\r\nMy WhatsApp number: ${fullWhatsappNumber}${email.trim() ? `\r\nMy email: ${email.trim()}` : ''}`;
    const whatsappTab = window.open('about:blank', '_blank');
    if (whatsappTab) whatsappTab.opener = null;
    const attribution = getLeadAttribution();
    const { error } = await supabase.from('contact_submissions').insert([{
      name: 'Contact profile check',
      email: email.trim() || 'contact@publicgermany.local',
      inquiry_type: 'free_profile_check',
      subject: 'Free profile check',
      message: `WhatsApp: ${fullWhatsappNumber}\r\n\r\n${message}\r\n\r\n${germanGradeEstimate}`,
      whatsapp: fullWhatsappNumber,
      status: 'New',
      duplicate_key: duplicateKey,
      next_followup_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      profile_check_answers: {
        ...PROFILE_CHECK_QUESTIONS.reduce<Record<string, string>>((result, question, index) => {
          result[`q${index + 1}`] = `${question.prompt}\r\n${answers[index].trim()}`;
          return result;
        }, {}),
        german_grade: germanGradeEstimate,
      },
      ...attribution,
    }]);
    setIsSubmitting(false);
    if (error) {
      whatsappTab?.close();
      if (error.code === '23505') {
        localStorage.setItem(duplicateKey, Date.now().toString());
        toast({
          title: 'Profile check already submitted',
          description: 'We already have a profile check for this WhatsApp number.',
          variant: 'destructive',
        });
        return;
      }
      toast({ title: 'Could not send', description: 'Please try WhatsApp or email instead.', variant: 'destructive' });
      return;
    }
    localStorage.setItem(duplicateKey, Date.now().toString());
    toast({ title: 'Profile check received', description: 'Reply within 24 hours.' });
    setSubmittedMessage(whatsappMessage);
    const hasWhatsAppTab = Boolean(whatsappTab && !whatsappTab.closed);
    setWhatsappOpened(hasWhatsAppTab);
    if (hasWhatsAppTab && whatsappTab) whatsappTab.location.replace(getWhatsAppUrl(whatsappMessage));
    setWhatsapp('');
    setEmail('');
    setAnswers(PROFILE_CHECK_QUESTIONS.map(() => ''));
    setConsent(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-[44px] border border-pg-sep bg-pg-bg p-5 sm:p-8">
      <div>
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-pg-label2">
          <span>Profile check progress</span>
          <span>{answeredCount} of {PROFILE_CHECK_QUESTIONS.length}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-pg-bg2">
          <div className="h-full rounded-full bg-pg-accent transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-whatsapp">WhatsApp number *</Label>
          <div className="flex gap-2">
            <Input
              className="w-24"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-country-code"
              aria-label="Country calling code"
              value={callingCode}
              onChange={(event) => setCallingCode(normalizeCallingCode(event.target.value))}
              maxLength={4}
              placeholder="+91"
              required
            />
            <Input
              id="contact-whatsapp"
              className="flex-1"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={whatsapp}
              onChange={(event) => setWhatsapp(normalizeNationalNumber(event.target.value, callingCode))}
              pattern={callingCode === DEFAULT_CALLING_CODE ? '[6-9][0-9]{9}' : '[0-9]{4,14}'}
              maxLength={getMaximumNationalNumberLength(callingCode)}
              placeholder="Phone number"
              aria-describedby="contact-whatsapp-help"
              required
            />
          </div>
          <p id="contact-whatsapp-help" className="text-xs text-pg-label2">
            Edit the country calling code if needed, then enter the phone number without that code.
            <span className="block italic">Example: 9876543210</span>
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email (optional)</Label>
          <Input id="contact-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <p className="text-xs italic text-pg-label2">Example: student@gmail.com</p>
        </div>
      </div>
      {PROFILE_CHECK_QUESTIONS.map(({ prompt, example }, index) => (
        <div key={prompt} className="space-y-2">
          <Label htmlFor={`answer-${index}`}>{index + 1}. {prompt} *</Label>
          <p className="text-xs italic text-pg-label2">Example: {example}</p>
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
      <p className="rounded-lg bg-pg-bg2 p-3 text-sm text-pg-label2" aria-live="polite">
        {germanGrade === null && !answers[1].trim() && !answers[4].trim()
          ? 'Enter your grade and minimum passing grade to calculate the German grade automatically.'
          : germanGradeEstimate}
      </p>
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
        <div role="status" className="space-y-3 rounded-xl border border-pg-sep bg-pg-bg2 p-4">
          <p className="text-sm text-pg-label">
            Your details are saved. {whatsappOpened ? 'WhatsApp opened in a new tab; review and send your answers there.' : 'Open WhatsApp to send your answers.'}
            {' '}Then join our WhatsApp group below.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button asChild variant="outline">
              <a href={getWhatsAppUrl(submittedMessage)} target="_blank" rel="noreferrer">Send answers on WhatsApp</a>
            </Button>
            <Button asChild variant="outline">
              <a href={WHATSAPP_GROUP_INVITE} target="_blank" rel="noreferrer">Join WhatsApp group</a>
            </Button>
          </div>
        </div>
      )}
      <Button type="submit" disabled={isSubmitting || !consent || !validWhatsapp || answers.some((answer) => !answer.trim())} className="w-full bg-[#FF6A00] hover:bg-[#D95500]">
        {isSubmitting ? 'Sending...' : 'Send free profile check'}
      </Button>
    </form>
  );
};
