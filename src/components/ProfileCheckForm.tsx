import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import {
  getWhatsAppUrl,
  INSTAGRAM_PROFILE_URL,
  WHATSAPP_GROUP_INVITE,
} from '@/lib/publicLinks';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { GradeInput } from '@/components/GradeInput';
import {
  createGradeInputValue,
  formatGradeValue,
  type GradeInputValue,
} from '@/lib/gradeInput';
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
  getProfileCheckQuestions,
  makeEmptyAnswers,
  PROFILE_CHECK_PATHWAY_LABELS,
  PROFILE_CHECK_TRACK_LABELS,
  type ProfileCheckPathway,
  type ProfileCheckTrack,
} from '@/lib/profileCheckTracks';
import {
  calculateModifiedBavarianGradeOnScale,
  calculateWeightedGermanGrade,
  getModifiedBavarianGradeValidationError,
} from '@/lib/germanGrade';

const ACADEMIC_ANSWER_KEYS = new Set([
  'degree_university',
  'degree_grade',
  'degree_duration',
  'degree_credits',
  'minimum_passing_grade',
  'twelfth_board_stream',
  'twelfth_marks',
  'twelfth_minimum_passing_mark',
  'first_year_degree_university',
  'first_year_grade',
  'first_year_minimum_passing_grade',
]);
const GRADE_ANSWER_KEYS = new Set([
  'degree_grade',
  'minimum_passing_grade',
  'twelfth_marks',
  'twelfth_minimum_passing_mark',
  'first_year_grade',
  'first_year_minimum_passing_grade',
]);

export default function ProfileCheckForm() {
  const [track, setTrack] = useState<ProfileCheckTrack>('masters');
  const [pathway, setPathway] = useState<ProfileCheckPathway>('studienkolleg');
  const [callingCode, setCallingCode] = useState(DEFAULT_CALLING_CODE);
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>(
    () => makeEmptyAnswers('masters', 'studienkolleg'),
  );
  const [mastersGradeInput, setMastersGradeInput] = useState(() => createGradeInputValue('flexibleScale'));
  const [twelfthGradeInput, setTwelfthGradeInput] = useState(() => createGradeInputValue('percentageOnly'));
  const [firstYearGradeInput, setFirstYearGradeInput] = useState(() => createGradeInputValue('flexibleScale'));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [consent, setConsent] = useState(false);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const { toast } = useToast();
  const questions = getProfileCheckQuestions(track, pathway);
  const fullWhatsappNumber = formatInternationalPhoneNumber(callingCode, whatsapp);
  const validWhatsapp = isValidInternationalPhoneNumber(callingCode, whatsapp);
  const mastersGrade = calculateModifiedBavarianGradeOnScale(
    mastersGradeInput.obtained,
    mastersGradeInput.max,
    mastersGradeInput.minPass,
  );
  const twelfthGrade = calculateModifiedBavarianGradeOnScale(
    twelfthGradeInput.obtained,
    twelfthGradeInput.max,
    twelfthGradeInput.minPass,
  );
  const firstYearGrade = firstYearGradeInput.pending
    ? null
    : calculateModifiedBavarianGradeOnScale(
        firstYearGradeInput.obtained,
        firstYearGradeInput.max,
        firstYearGradeInput.minPass,
      );
  const weightedBachelorsGrade = track === 'bachelors' && pathway === 'direct-bachelors'
    ? calculateWeightedGermanGrade(twelfthGrade, firstYearGrade)
    : null;
  const gradeValue = (grade: number | null) => grade === null ? '—' : grade.toFixed(1);
  const germanGrade = track === 'masters'
    ? `German GPA estimate: ${gradeValue(mastersGrade)}`
    : pathway === 'studienkolleg'
      ? `12th German GPA estimate: ${gradeValue(twelfthGrade)}`
      : firstYearGradeInput.pending
        ? `12th: ${gradeValue(twelfthGrade)} · 1st year: Pending`
        : [
            `12th: ${gradeValue(twelfthGrade)}`,
            `1st year: ${gradeValue(firstYearGrade)}`,
            `50/50 estimate: ${gradeValue(weightedBachelorsGrade)}`,
          ].join(' · ');
  const germanGradeMessage = track === 'masters'
    ? gradeValue(mastersGrade)
    : pathway === 'studienkolleg'
      ? `12th: ${gradeValue(twelfthGrade)}`
      : firstYearGradeInput.pending
        ? `12th: ${gradeValue(twelfthGrade)}; 1st year: Pending`
        : `12th: ${gradeValue(twelfthGrade)}; 1st year: ${gradeValue(firstYearGrade)}; 50/50 estimate: ${gradeValue(weightedBachelorsGrade)}`;
  const mastersGradeError = getModifiedBavarianGradeValidationError(
    mastersGradeInput.obtained,
    mastersGradeInput.max,
    mastersGradeInput.minPass,
  );
  const twelfthGradeError = getModifiedBavarianGradeValidationError(
    twelfthGradeInput.obtained,
    twelfthGradeInput.max,
    twelfthGradeInput.minPass,
  );
  const firstYearGradeError = firstYearGradeInput.pending
    ? null
    : getModifiedBavarianGradeValidationError(
        firstYearGradeInput.obtained,
        firstYearGradeInput.max,
        firstYearGradeInput.minPass,
      );
  const gradesValid = track === 'masters'
    ? mastersGrade !== null
    : twelfthGrade !== null
      && (pathway !== 'direct-bachelors' || firstYearGradeInput.pending || firstYearGrade !== null);
  const completedGradeKeys = new Set<string>();
  if (track === 'masters' && mastersGrade !== null) {
    completedGradeKeys.add('degree_grade');
    completedGradeKeys.add('minimum_passing_grade');
  }
  if (track === 'bachelors' && twelfthGrade !== null) {
    completedGradeKeys.add('twelfth_marks');
    completedGradeKeys.add('twelfth_minimum_passing_mark');
  }
  if (
    track === 'bachelors'
    && pathway === 'direct-bachelors'
    && (firstYearGradeInput.pending || firstYearGrade !== null)
  ) {
    completedGradeKeys.add('first_year_grade');
    completedGradeKeys.add('first_year_minimum_passing_grade');
  }
  const answeredCount = questions.filter(({ key }) => (
    completedGradeKeys.has(key) || (!GRADE_ANSWER_KEYS.has(key) && answers[key]?.trim())
  )).length;
  const progress = Math.round((answeredCount / questions.length) * 100);
  const showSubmitRequirements = answeredCount === questions.length && (!consent || !validWhatsapp);
  const answerText = (key: string) => answers[key]?.trim() || 'Not provided';
  const formatAnswer = (key: string, prompt: string) => `*${prompt}:* ${answerText(key)}`;
  const academicAnswers = questions.filter(({ key }) => ACADEMIC_ANSWER_KEYS.has(key));
  const profileAnswers = questions.filter(({ key }) => !ACADEMIC_ANSWER_KEYS.has(key));
  const whatsappMessage = [
    'Hey Roshn, I would like a free profile check for Germany.',
    '',
    '*Academics*',
    `*Track:* ${PROFILE_CHECK_TRACK_LABELS[track]}`,
    ...(track === 'bachelors' ? [`*Pathway:* ${PROFILE_CHECK_PATHWAY_LABELS[pathway]}`] : []),
    ...academicAnswers.map(({ key, prompt }) => formatAnswer(key, prompt)),
    `*German GPA estimate:* ${germanGradeMessage}`,
    '',
    '*Profile*',
    ...profileAnswers.map(({ key, prompt }) => formatAnswer(key, prompt)),
    '',
    '*Contact*',
    `*WhatsApp:* ${fullWhatsappNumber}`,
    ...(email.trim() ? [`*Email:* ${email.trim()}`] : []),
    '',
    `WhatsApp group: ${WHATSAPP_GROUP_INVITE}`,
    `Instagram: ${INSTAGRAM_PROFILE_URL}`,
  ].join('\r\n');

  const changeTrack = (nextTrack: ProfileCheckTrack) => {
    if (nextTrack === track) return;
    setTrack(nextTrack);
    setAnswers(makeEmptyAnswers(nextTrack, pathway));
    setMastersGradeInput(createGradeInputValue('flexibleScale'));
    setTwelfthGradeInput(createGradeInputValue('percentageOnly'));
    setFirstYearGradeInput(createGradeInputValue('flexibleScale'));
  };

  const changePathway = (nextPathway: ProfileCheckPathway) => {
    if (nextPathway === pathway) return;
    setPathway(nextPathway);
    setAnswers(makeEmptyAnswers(track, nextPathway));
    setMastersGradeInput(createGradeInputValue('flexibleScale'));
    setTwelfthGradeInput(createGradeInputValue('percentageOnly'));
    setFirstYearGradeInput(createGradeInputValue('flexibleScale'));
  };

  const updateGradeInput = (
    value: GradeInputValue,
    setGradeInput: (nextValue: GradeInputValue) => void,
    obtainedKey: string,
    passingKey: string,
  ) => {
    setGradeInput(value);
    setAnswers((current) => ({
      ...current,
      [obtainedKey]: formatGradeValue(value, 'obtained'),
      [passingKey]: formatGradeValue(value, 'minPass'),
    }));
  };

  const gradeEstimateBadge = (text: string) => (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-pg-bg2 p-3 text-sm text-pg-label2" aria-live="polite">
      <p>{text}</p>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label="How the German GPA estimate is calculated"
            className="shrink-0 rounded-full p-1 text-pg-label2 hover:bg-pg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[280px] text-xs">
          Estimate calculated with the Modified Bavarian Formula. Direct Bachelor's uses the 12th and 1st-year estimates as an equal 50/50 average.
        </TooltipContent>
      </Tooltip>
    </div>
  );

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (
      questions.some(({ key }) => !answers[key]?.trim())
      || !validWhatsapp
      || !consent
      || !gradesValid
    ) return;
    const duplicateDigits = callingCode === DEFAULT_CALLING_CODE ? whatsapp : fullWhatsappNumber.replace(/\D/g, '');
    const duplicateKey = `profile-check:${duplicateDigits}`;
    setSaving(true);
    const whatsappTab = window.open('about:blank', '_blank');
    if (whatsappTab) whatsappTab.opener = null;
    const attribution = getLeadAttribution();
    const { error } = await supabase.rpc('submit_profile_check', {
      p_submission: {
        email: email.trim() || 'profile-check@publicgermany.local',
        inquiry_type: 'free_profile_check',
        message: whatsappMessage,
        whatsapp: fullWhatsappNumber,
        duplicate_key: duplicateKey,
        next_followup_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        profile_check_answers: {
          track,
          ...(track === 'bachelors' ? { pathway } : {}),
          answers: Object.fromEntries(
            questions.map(({ key }) => [key, answers[key].trim()]),
          ),
          german_grade: germanGrade,
        },
        ...attribution,
      },
    });
    setSaving(false);
    if (error) {
      whatsappTab?.close();
      if (error.message.includes('different contact details')) {
        toast({
          title: 'Contact details do not match',
          description: 'To update your saved profile check, use the same WhatsApp number and email as before.',
          variant: 'destructive',
        });
        return;
      }
      toast({ title: 'Could not save the profile check', description: 'Please continue with WhatsApp instead.', variant: 'destructive' });
      return;
    }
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
          Your profile check is saved or updated on our website. {whatsappOpened ? 'WhatsApp opened in a new tab; review and send your answers there.' : 'Open WhatsApp to send your answers.'}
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
      <div className="space-y-3">
        <p className="text-sm font-semibold text-pg-label">Choose your study track</p>
        <div role="tablist" aria-label="Study track" className="flex flex-wrap gap-2">
          {(['masters', 'bachelors'] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={track === item}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                track === item
                  ? 'border-[#FF6A00] bg-[#FF6A00] text-white'
                  : 'border-pg-sep bg-pg-bg2 text-pg-label2 hover:border-[#FF6A00]'
              }`}
              onClick={() => changeTrack(item)}
            >
              {PROFILE_CHECK_TRACK_LABELS[item]}
            </button>
          ))}
        </div>
      </div>

      {track === 'bachelors' && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-pg-label">Choose your pathway</p>
          <div role="group" aria-label="Bachelor's pathway" className="flex flex-wrap gap-2">
            {(['studienkolleg', 'direct-bachelors'] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={pathway === item}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  pathway === item
                    ? 'border-[#FF6A00] bg-[#FF6A00] text-white'
                    : 'border-pg-sep bg-pg-bg2 text-pg-label2 hover:border-[#FF6A00]'
                }`}
                onClick={() => changePathway(item)}
              >
                {PROFILE_CHECK_PATHWAY_LABELS[item]}
              </button>
            ))}
          </div>
        </div>
      )}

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

      {questions.map(({ key, prompt, example, options, multiline }, index) => {
        const gradeQuestion = key === 'degree_grade'
          || key === 'minimum_passing_grade'
          || key === 'twelfth_marks'
          || key === 'twelfth_minimum_passing_mark'
          || key === 'first_year_grade'
          || key === 'first_year_minimum_passing_grade';
        const questionLabel = (
          <p
            id={`profile-check-label-${key}`}
            className="text-sm font-medium text-pg-label"
          >
            {index + 1}. {prompt} *
          </p>
        );

        return (
          <div key={key} className="space-y-2">
            {options || gradeQuestion ? questionLabel : (
              <label htmlFor={`profile-check-${key}`} className="block text-sm font-medium text-pg-label">
                {index + 1}. {prompt} *
              </label>
            )}
            {example && <p className="text-xs italic text-pg-label2">Example: {example}</p>}
            {key === 'degree_grade' && (
              <GradeInput
                mode="flexibleScale"
                value={mastersGradeInput}
                onChange={(value) => updateGradeInput(value, setMastersGradeInput, 'degree_grade', 'minimum_passing_grade')}
                gradeLabel={prompt}
              />
            )}
            {key === 'minimum_passing_grade' && (
              <>
                <GradeInput
                  mode="flexibleScale"
                  value={mastersGradeInput}
                  onChange={(value) => updateGradeInput(value, setMastersGradeInput, 'degree_grade', 'minimum_passing_grade')}
                  gradeLabel="Bachelor's grade"
                  section="minimumPass"
                  validationError={mastersGradeError}
                />
                {track === 'masters' && mastersGrade !== null && gradeEstimateBadge(germanGrade)}
              </>
            )}
            {key === 'twelfth_marks' && (
              <GradeInput
                mode="percentageOnly"
                value={twelfthGradeInput}
                onChange={(value) => updateGradeInput(value, setTwelfthGradeInput, 'twelfth_marks', 'twelfth_minimum_passing_mark')}
                gradeLabel={prompt}
              />
            )}
            {key === 'twelfth_minimum_passing_mark' && (
              <>
                <GradeInput
                  mode="percentageOnly"
                  value={twelfthGradeInput}
                  onChange={(value) => updateGradeInput(value, setTwelfthGradeInput, 'twelfth_marks', 'twelfth_minimum_passing_mark')}
                  gradeLabel="12th percentage (%)"
                  section="minimumPass"
                  validationError={twelfthGradeError}
                />
                {twelfthGrade !== null && gradeEstimateBadge(germanGrade)}
              </>
            )}
            {key === 'first_year_grade' && (
              <GradeInput
                mode="flexibleScale"
                value={firstYearGradeInput}
                onChange={(value) => updateGradeInput(value, setFirstYearGradeInput, 'first_year_grade', 'first_year_minimum_passing_grade')}
                gradeLabel={prompt}
                allowPending
              />
            )}
            {key === 'first_year_minimum_passing_grade' && (
              <>
                <GradeInput
                  mode="flexibleScale"
                  value={firstYearGradeInput}
                  onChange={(value) => updateGradeInput(value, setFirstYearGradeInput, 'first_year_grade', 'first_year_minimum_passing_grade')}
                  gradeLabel="1st-year Bachelor's grade"
                  section="minimumPass"
                  allowPending
                  validationError={firstYearGradeError}
                />
                {twelfthGrade !== null && (firstYearGradeInput.pending || firstYearGrade !== null)
                  && gradeEstimateBadge(germanGrade)}
              </>
            )}
            {!gradeQuestion && (options ? (
              <div role="group" aria-labelledby={`profile-check-label-${key}`} className="flex flex-wrap gap-2">
                {options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={answers[key] === option}
                    className={`rounded-full border px-3 py-2 text-sm transition-colors ${
                      answers[key] === option
                        ? 'border-[#FF6A00] bg-[#FF6A00] text-white'
                        : 'border-pg-sep bg-pg-bg2 text-pg-label2 hover:border-[#FF6A00]'
                    }`}
                    onClick={() => setAnswers((current) => ({ ...current, [key]: option }))}
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : multiline ? (
              <Textarea
                id={`profile-check-${key}`}
                rows={2}
                required
                value={answers[key] || ''}
                onChange={(event) => setAnswers((current) => ({ ...current, [key]: event.target.value }))}
              />
            ) : (
              <Input
                id={`profile-check-${key}`}
                required
                value={answers[key] || ''}
                onChange={(event) => setAnswers((current) => ({ ...current, [key]: event.target.value }))}
              />
            ))}
          </div>
        );
      })}
      <p className="text-sm text-pg-label2">
        If you provide wrong or dummy WhatsApp or email details, please don't expect a reply from our side. Thank you.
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
        disabled={saving || !consent || !validWhatsapp || !gradesValid || answeredCount !== questions.length}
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
