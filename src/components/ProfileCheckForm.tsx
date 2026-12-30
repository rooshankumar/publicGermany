import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { getWhatsAppUrl, WHATSAPP_GROUP_INVITE } from '@/lib/publicLinks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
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

export default function ProfileCheckForm() {
  const [callingCode, setCallingCode] = useState(DEFAULT_CALLING_CODE);
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [answers, setAnswers] = useState<string[]>(() => PROFILE_CHECK_QUESTIONS.map(() => ''));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [consent, setConsent] = useState(false);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const { toast } = useToast();
  const fullWhatsappNumber = formatInternationalPhoneNumber(callingCode, whatsapp);
  const validWhatsapp = isValidInternationalPhoneNumber(callingCode, whatsapp);
  const answeredCount = answers.filter((answer) => answer.trim()).length;
  const progress = Math.round((answeredCount / PROFILE_CHECK_QUESTIONS.length) * 100);
  const showSubmitRequirements = answeredCount === PROFILE_CHECK_QUESTIONS.length && (!consent || !validWhatsapp);
  const germanGrade = calculateModifiedBavarianGrade(answers[1], answers[4]);
  const germanGradeEstimate = formatGermanGradeEstimate(germanGrade);
  const answersMessage = PROFILE_CHECK_QUESTIONS
    .map(({ prompt }, index) => `${index + 1}. ${prompt}\r\n${answers[index].replace(/\s*\r?\n\s*/g, ' ').trim()}`)
    .join('\r\n');
  const whatsappMessage = `I would like a free profile check for Germany.\r\n\r\n${answersMessage}\r\n\r\n${germanGradeEstimate}\r\n\r\nMy WhatsApp number: ${fullWhatsappNumber}${email.trim() ? `\r\nMy email: ${email.trim()}` : ''}`;

  const submit = async (event: FormEvent) => {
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
    setSaving(true);
    const whatsappTab = window.open('about:blank', '_blank');
    if (whatsappTab) whatsappTab.opener = null;
    const attribution = getLeadAttribution();
    const { error } = await supabase.from('contact_submissions').insert([{
      name: 'Free profile check',
      email: email.trim() || 'profile-check@publicgermany.local',
      inquiry_type: 'free_profile_check',
      subject: 'Free profile check',
      message: `WhatsApp: ${fullWhatsappNumber}\r\n\r\n${answersMessage}\r\n\r\n${germanGradeEstimate}`,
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
    setSaving(false);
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
      toast({ title: 'Could not save the profile check', description: 'Please continue with WhatsApp instead.', variant: 'destructive' });
      return;
    }
    localStorage.setItem(duplicateKey, Date.now().toString());
    setSubmitted(true);
    const hasWhatsAppTab = Boolean(whatsappTab && !whatsappTab.closed);
    setWhatsappOpened(hasWhatsAppTab);
    if (hasWhatsAppTab && whatsappTab) whatsappTab.location.replace(getWhatsAppUrl(whatsappMessage));
  };

  if (submitted) {
    return (
      <div className="rounded-[44px] bg-pg-bg2 p-6 sm:p-8">
        <h2 className="text-2xl font-bold">Your next step.</h2>
        <p className="mt-3 text-pg-label2">
          Your profile check is saved on our website. {whatsappOpened ? 'WhatsApp opened in a new tab; review and send your answers there.' : 'Open WhatsApp to send your answers.'}
        </p>
        <p className="mt-3 text-sm text-pg-label2">To join our WhatsApp group, tap the invite below and confirm Join in WhatsApp. Group membership requires your confirmation.</p>
        <p className="mt-4 text-sm text-pg-label2">Reply within 24 hours. Nobody can promise an admission or a visa. I plan it properly and do my best.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild className="bg-[#FF6A00] hover:bg-[#D95500]">
            <a href={getWhatsAppUrl(whatsappMessage)} target="_blank" rel="noreferrer">Send answers on WhatsApp</a>
          </Button>
          <Button asChild variant="outline">
            <a href={WHATSAPP_GROUP_INVITE} target="_blank" rel="noreferrer">Join WhatsApp group</a>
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
          <span>{answeredCount} of {PROFILE_CHECK_QUESTIONS.length}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-pg-bg2">
          <div className="h-full rounded-full bg-pg-accent transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-pg-label">WhatsApp number *
          <div className="mt-2 flex gap-2">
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
              className="flex-1"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              aria-label="WhatsApp number without country code"
              value={whatsapp}
              onChange={(event) => setWhatsapp(normalizeNationalNumber(event.target.value, callingCode))}
              pattern={callingCode === DEFAULT_CALLING_CODE ? '[6-9][0-9]{9}' : '[0-9]{4,14}'}
              maxLength={getMaximumNationalNumberLength(callingCode)}
              placeholder="Phone number"
              aria-describedby="profile-check-whatsapp-help"
              required
            />
          </div>
          <span id="profile-check-whatsapp-help" className="mt-1 block text-xs font-normal text-pg-label2">
            Edit the country calling code if needed, then enter the phone number without that code.
            <span className="block italic">Example: 9876543210</span>
          </span>
        </label>
        <label className="text-sm font-medium text-pg-label">Email (optional)
          <Input className="mt-2" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <span className="mt-1 block text-xs font-normal italic text-pg-label2">Example: student@gmail.com</span>
        </label>
      </div>
      {PROFILE_CHECK_QUESTIONS.map(({ prompt, example }, index) => (
        <label key={prompt} className="block text-sm font-medium text-pg-label">
          {index + 1}. {prompt}
          <span className="mt-1 block text-xs font-normal italic text-pg-label2">Example: {example}</span>
          <Textarea
            className="mt-2"
            rows={2}
            required
            value={answers[index]}
            onChange={(e) => setAnswers((current) => current.map((answer, i) => i === index ? e.target.value : answer))}
          />
        </label>
      ))}
      <p className="rounded-lg bg-pg-bg2 p-3 text-sm text-pg-label2" aria-live="polite">
        {germanGrade === null && !answers[1].trim() && !answers[4].trim()
          ? 'Enter your grade and minimum passing grade to calculate the German grade automatically.'
          : germanGradeEstimate}
      </p>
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
      <Button
        type="submit"
        disabled={saving || !consent || !validWhatsapp || answeredCount !== PROFILE_CHECK_QUESTIONS.length}
        aria-describedby={showSubmitRequirements ? 'profile-check-submit-help' : undefined}
        className="w-full bg-[#FF6A00] hover:bg-[#D95500]"
      >
        {saving ? 'Preparing...' : 'Show my next step'}
      </Button>
      {showSubmitRequirements && (
        <div id="profile-check-submit-help" className="space-y-1 text-sm text-destructive" aria-live="polite">
          {!validWhatsapp && (
            <p>
              Enter a valid WhatsApp number. With +91, use a 10-digit Indian mobile number beginning with 6-9; for other countries, enter the number without the country code.
            </p>
          )}
          {!consent && <p>Check the consent box to continue.</p>}
        </div>
      )}
    </form>
  );
}
