import { FormEvent, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { getWhatsAppUrl, INSTAGRAM_PROFILE_URL, WHATSAPP_GROUP_INVITE } from '@/lib/publicLinks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
import {
  DIRECT_BACHELOR_PATHWAY,
  getProfileCheckQuestions,
  PROFILE_CHECK_TRACK_LABELS,
  PROFILE_CHECK_WARNING,
  type ProfileCheckPathway,
  type ProfileCheckQuestion,
  type ProfileCheckTrack,
} from '@/lib/profileCheckTracks';
import {
  calculateDirectBachelorGermanGrade,
  calculateModifiedBavarianGrade,
  formatGermanGradeEstimate,
} from '@/lib/germanGrade';

type AnswersByTrack = Record<ProfileCheckTrack, Record<string, string>>;

const makeEmptyAnswers = (): AnswersByTrack => ({
  masters: Object.fromEntries(getProfileCheckQuestions('masters', '')),
  bachelor: Object.fromEntries(getProfileCheckQuestions('bachelor', DIRECT_BACHELOR_PATHWAY).map(({ key }) => [key, ''])),
});

const formatEstimateLine = (label: string, grade: number | null) =>
  `${label}: ${grade === null ? 'Could not calculate; please check the marks and minimum passing mark.' : `${grade.toFixed(1)} (Modified Bavarian Formula; truncated to one decimal)`}`;

function renderQuestionControl(
  question: ProfileCheckQuestion,
  index: number,
  value: string,
  onChange: (value: string) => void,
) {
  const promptId = `profile-check-${question.key}-prompt`;
  const inputId = `profile-check-${question.key}`;

  return (
    <div key={question.key} className="block text-sm font-medium text-pg-label">
      <p id={promptId}>{index + 1}. {question.prompt} *</p>
      {question.control === 'select' ? (
        <Select value={value || undefined} onValueChange={onChange}>
          <SelectTrigger id={inputId} aria-labelledby={promptId} className="mt-2">
            <SelectValue placeholder="Choose an option" />
          </SelectTrigger>
          <SelectContent>
            {question.options?.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
          </SelectContent>
        </Select>
      ) : question.control === 'textarea' ? (
        <Textarea
          id={inputId}
          className="mt-2"
          rows={2}
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-labelledby={promptId}
        />
      ) : (
        <Input
          id={inputId}
          className="mt-2"
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-labelledby={promptId}
        />
      )}
      {question.example && <span className="mt-1 block text-xs font-normal italic text-pg-label2">Example: {question.example}</span>}
    </div>
  );
}

export default function ProfileCheckForm() {
  const [track, setTrack] = useState<ProfileCheckTrack>('masters');
  const [answersByTrack, setAnswersByTrack] = useState<AnswersByTrack>(makeEmptyAnswers);
  const [callingCode, setCallingCode] = useState(DEFAULT_CALLING_CODE);
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [consent, setConsent] = useState(false);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const { toast } = useToast();

  const answers = answersByTrack[track];
  const pathway: ProfileCheckPathway = answers.pathway || '';
  const questions = useMemo(() => getProfileCheckQuestions(track, pathway), [track, pathway]);
  const fullWhatsappNumber = formatInternationalPhoneNumber(callingCode, whatsapp);
  const validWhatsapp = isValidInternationalPhoneNumber(callingCode, whatsapp);
  const answeredCount = questions.filter(({ key }) => answers[key]?.trim()).length;
  const progress = Math.round((answeredCount / questions.length) * 100);
  const complete = answeredCount === questions.length;
  const showSubmitRequirements = complete && (!consent || !validWhatsapp);

  const masterGermanGrade = track === 'masters'
    ? calculateModifiedBavarianGrade(answers.master_grade || '', answers.master_passing || '')
    : null;
  const class12GermanGrade = track === 'bachelor'
    ? calculateModifiedBavarianGrade(answers.class12_marks || '', answers.class12_passing || '')
    : null;
  const firstYearGermanGrade = track === 'bachelor' && pathway === DIRECT_BACHELOR_PATHWAY
    ? calculateModifiedBavarianGrade(answers.firstyear_marks || '', answers.firstyear_passing || '')
    : null;
  const directBachelorGermanGrade = track === 'bachelor' && pathway === DIRECT_BACHELOR_PATHWAY
    ? calculateDirectBachelorGermanGrade(
        answers.class12_marks || '',
        answers.class12_passing || '',
        answers.firstyear_marks || '',
        answers.firstyear_passing || '',
      )
    : null;

  const gradeLines = track === 'masters'
    ? [formatGermanGradeEstimate(masterGermanGrade)]
    : pathway === DIRECT_BACHELOR_PATHWAY
      ? [
          formatEstimateLine('12th German GPA', class12GermanGrade),
          formatEstimateLine('1st-year German GPA', firstYearGermanGrade),
          formatEstimateLine('Direct Bachelor’s German GPA (50/50 weighted)', directBachelorGermanGrade),
        ]
      : pathway
        ? [formatEstimateLine('Studienkolleg German GPA (12th marks)', class12GermanGrade)]
        : ['Choose a Bachelor’s pathway to see the relevant German GPA estimate.'];

  const updateAnswer = (key: string, value: string) => {
    setAnswersByTrack((current) => ({
      ...current,
      [track]: { ...current[track], [key]: value },
    }));
  };

  const responseRows = questions.map((question) => ({
    label: question.label,
    answer: (answers[question.key] || '').replace(/\s*\r?\n\s*/g, ' ').trim(),
    group: question.group,
  }));
  const profileAnswersMessage = (['Academics', 'Profile'] as const)
    .map((group) => {
      const rows = responseRows.filter((row) => row.group === group);
      return rows.length ? `*${group}*\r\n${rows.map(({ label, answer }) => `*${label}:* ${answer}`).join('\r\n')}` : '';
    })
    .filter(Boolean)
    .join('\r\n\r\n');
  const whatsappMessage = [
    'Hey Roshn, I would like a free profile check for Germany.',
    '',
    `*Track:* ${PROFILE_CHECK_TRACK_LABELS[track]}`,
    '',
    profileAnswersMessage,
    '',
    ...gradeLines.map((line) => `*${line.split(':')[0]}:* ${line.slice(line.indexOf(':') + 1).trim()}`),
    '',
    '*Contact*',
    `*WhatsApp:* ${fullWhatsappNumber}`,
    ...(email.trim() ? [`*Email:* ${email.trim()}`] : []),
    '',
    `*WhatsApp Group:* ${WHATSAPP_GROUP_INVITE}`,
    `*Instagram:* ${INSTAGRAM_PROFILE_URL}`,
  ].join('\r\n');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!complete || !validWhatsapp || !consent) return;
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
    const germanGradeSummary = gradeLines.join('\r\n');
    const { error } = await supabase.from('contact_submissions').insert([{
      name: 'Free profile check',
      email: email.trim() || 'profile-check@publicgermany.local',
      inquiry_type: 'free_profile_check',
      subject: `Free profile check — ${PROFILE_CHECK_TRACK_LABELS[track]}`,
      message: whatsappMessage,
      whatsapp: fullWhatsappNumber,
      status: 'New',
      duplicate_key: duplicateKey,
      next_followup_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      profile_check_answers: {
        track: PROFILE_CHECK_TRACK_LABELS[track],
        pathway: track === 'bachelor' ? pathway : null,
        responses: responseRows,
        german_grade: germanGradeSummary,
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
        <p className="mt-4 text-sm text-pg-label2">Reply within 24 hours.</p>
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
      <div role="tablist" aria-label="Profile check study track" className="grid grid-cols-2 rounded-xl bg-pg-bg2 p-1">
        {(['masters', 'bachelor'] as const).map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={track === item}
            className={`min-h-11 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${track === item ? 'bg-pg-bg text-pg-label shadow-sm' : 'text-pg-label2 hover:text-pg-label'}`}
            onClick={() => setTrack(item)}
          >
            {PROFILE_CHECK_TRACK_LABELS[item]}
          </button>
        ))}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-pg-label2">
          <span>Profile check progress</span>
          <span>{answeredCount} of {questions.length}</span>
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
          <Input className="mt-2" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <span className="mt-1 block text-xs font-normal italic text-pg-label2">Example: student@gmail.com</span>
        </label>
      </div>

      {questions.map((question, index) => renderQuestionControl(
        question,
        index,
        answers[question.key] || '',
        (value) => updateAnswer(question.key, value),
      ))}

      <p className="rounded-lg bg-pg-bg2 p-3 text-sm text-pg-label2" aria-live="polite">
        {gradeLines.join(' · ')}
      </p>
      <p className="text-sm text-pg-label2">Free profile check. No payment. Reply within 24 hours.</p>
      <p className="rounded-lg border border-pg-sep bg-pg-bg2 p-3 text-sm font-medium text-pg-label" role="note">
        {PROFILE_CHECK_WARNING}
      </p>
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
        disabled={saving || !consent || !validWhatsapp || !complete}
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