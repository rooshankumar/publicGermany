import { PROFILE_CHECK_QUESTIONS } from './profileCheckQuestions';

export type ProfileCheckTrack = 'masters' | 'bachelors';
export type ProfileCheckPathway = 'studienkolleg' | 'direct-bachelors';

export interface ProfileCheckQuestion {
  key: string;
  prompt: string;
  example?: string;
  options?: readonly string[];
  multiline?: boolean;
}

export const PROFILE_CHECK_TRACK_LABELS: Record<ProfileCheckTrack, string> = {
  masters: "Master's",
  bachelors: "Bachelor's / Studienkolleg",
};

export const PROFILE_CHECK_PATHWAY_LABELS: Record<ProfileCheckPathway, string> = {
  studienkolleg: 'Studienkolleg (STK)',
  'direct-bachelors': "Direct Bachelor's",
};

const IELTS_OPTIONS = ['Less than 6.0', '6.0', '6.5', '7.0', 'More than 7.0'];
const GERMAN_LEVEL_OPTIONS = ['None', 'A1', 'A2', 'B1', 'B2'];
const APS_OPTIONS = ['Yes', 'No', 'Applied'];
const WORK_EXPERIENCE_OPTIONS = ['Fresher', '1 year', '2+ years'];
const INTAKE_OPTIONS = ['Summer 2027', 'Winter 2027', 'Summer 2028', 'Winter 2028'];
const PASSING_GRADE_OPTIONS = ['4 CGPA', '5 CGPA', '40%', '50%'];

const MASTERS_QUESTIONS: ProfileCheckQuestion[] = [
  {
    key: 'degree_university',
    prompt: "Bachelor's degree and university name",
    example: 'B.Tech in Computer Science, Delhi University',
  },
  {
    key: 'degree_grade',
    prompt: 'CGPA/percentage and maximum scale',
    example: '6.18/10, 78%, or 3.2/4',
  },
  {
    key: 'degree_duration',
    prompt: 'Degree duration',
    options: ['3 years', '4 years'],
  },
  {
    key: 'degree_credits',
    prompt: 'Total credits in your degree',
    example: '160 credits',
  },
  {
    key: 'minimum_passing_grade',
    prompt: 'Minimum passing grade on that same scale',
    options: PASSING_GRADE_OPTIONS,
  },
  {
    key: 'ielts',
    prompt: 'IELTS score',
    options: IELTS_OPTIONS,
  },
  {
    key: 'german_level',
    prompt: 'German level',
    options: GERMAN_LEVEL_OPTIONS,
  },
  {
    key: 'target_course',
    prompt: "Target Master's course in Germany",
    example: 'Computer Science',
  },
  {
    key: 'aps',
    prompt: 'APS status',
    options: APS_OPTIONS,
  },
  {
    key: 'work_experience',
    prompt: 'Work experience',
    options: WORK_EXPERIENCE_OPTIONS,
  },
  {
    key: 'target_intake',
    prompt: 'Target intake',
    options: INTAKE_OPTIONS,
  },
  {
    key: 'backlogs_study_gap',
    prompt: 'Any backlogs or study gap',
    example: 'No backlogs, 1-year study gap',
    multiline: true,
  },
];

const BACHELORS_SHARED_QUESTIONS: ProfileCheckQuestion[] = [
  { key: 'ielts', prompt: 'IELTS score', options: [...IELTS_OPTIONS, 'Not required'] },
  { key: 'german_level', prompt: 'German level', options: GERMAN_LEVEL_OPTIONS },
  {
    key: 'target_course',
    prompt: "Target Bachelor's course",
    example: 'Computer Science',
  },
  { key: 'aps', prompt: 'APS status', options: APS_OPTIONS },
  { key: 'work_experience', prompt: 'Work experience', options: WORK_EXPERIENCE_OPTIONS },
  { key: 'target_intake', prompt: 'Target intake', options: INTAKE_OPTIONS },
  {
    key: 'backlogs_study_gap',
    prompt: 'Any backlogs or study gap',
    example: 'No backlogs, 1-year study gap',
    multiline: true,
  },
];

const STUDIENKOLLEG_QUESTIONS: ProfileCheckQuestion[] = [
  {
    key: 'twelfth_board_stream',
    prompt: '12th board and stream',
    example: 'CBSE, Science',
  },
  {
    key: 'twelfth_marks',
    prompt: '12th marks or percentage out of 100',
    example: '84%',
  },
  {
    key: 'twelfth_minimum_passing_mark',
    prompt: 'Minimum passing mark in 12th',
    options: ['33%', '35%', '40%', '50%'],
  },
];

const DIRECT_BACHELORS_QUESTIONS: ProfileCheckQuestion[] = [
  ...STUDIENKOLLEG_QUESTIONS,
  {
    key: 'first_year_degree_university',
    prompt: "1st-year Bachelor's degree and university name",
    example: 'B.Sc. Computer Science, Delhi University',
  },
  {
    key: 'first_year_grade',
    prompt: "1st-year Bachelor's CGPA/percentage and maximum scale",
    example: '7.8/10 or 75%',
  },
  {
    key: 'first_year_minimum_passing_grade',
    prompt: 'Minimum passing grade on that same scale',
    options: PASSING_GRADE_OPTIONS,
  },
];

export function getProfileCheckQuestions(
  track: ProfileCheckTrack,
  pathway: ProfileCheckPathway,
): ProfileCheckQuestion[] {
  if (track === 'masters') return MASTERS_QUESTIONS;
  return [
    ...(pathway === 'direct-bachelors' ? DIRECT_BACHELORS_QUESTIONS : STUDIENKOLLEG_QUESTIONS),
    ...BACHELORS_SHARED_QUESTIONS,
  ];
}

export function makeEmptyAnswers(
  track: ProfileCheckTrack,
  pathway: ProfileCheckPathway,
): Record<string, string> {
  return Object.fromEntries(
    getProfileCheckQuestions(track, pathway).map(({ key }) => [key, '']),
  );
}

export interface SavedProfileCheckDetails {
  trackLabel: string;
  pathwayLabel: string | null;
  answers: Array<{ prompt: string; answer: string }>;
  germanGrade: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function readSavedProfileCheckDetails(value: unknown): SavedProfileCheckDetails {
  const saved = isRecord(value) ? value : {};
  const isBachelorsTrack = saved.track === 'bachelors'
    || saved.track === 'bachelor'
    || (typeof saved.track === 'string' && saved.track.toLowerCase().includes('bachelor'));
  const track: ProfileCheckTrack = isBachelorsTrack ? 'bachelors' : 'masters';
  const pathway: ProfileCheckPathway = saved.pathway === 'direct-bachelors'
    || (typeof saved.pathway === 'string' && saved.pathway.toLowerCase().includes('direct'))
    ? 'direct-bachelors'
    : 'studienkolleg';
  const questions = saved.track === 'bachelors' || saved.track === 'masters' || isBachelorsTrack
    ? getProfileCheckQuestions(track, pathway)
    : PROFILE_CHECK_QUESTIONS.map(({ prompt }, index) => ({ key: `q${index + 1}`, prompt }));
  const answerValues = isRecord(saved.answers) ? saved.answers : saved;
  const savedResponses = Array.isArray(saved.responses)
    ? saved.responses.flatMap((response) => {
        if (!isRecord(response) || typeof response.label !== 'string' || typeof response.answer !== 'string') {
          return [];
        }
        return [{ prompt: response.label, answer: response.answer }];
      })
    : [];
  const answers = savedResponses.length > 0
    ? savedResponses
    : questions.map(({ key, prompt }, index) => {
    const stored = answerValues[key] ?? saved[`q${index + 1}`];
    if (typeof stored !== 'string') return { prompt, answer: '' };
    const legacyPrompt = PROFILE_CHECK_QUESTIONS[index]?.prompt;
    const legacyPrefix = legacyPrompt ? `${legacyPrompt}\r\n` : '';
    const answer = legacyPrefix && stored.startsWith(legacyPrefix)
      ? stored.slice(legacyPrefix.length)
      : stored;
    return { prompt, answer };
    });

  return {
    trackLabel: PROFILE_CHECK_TRACK_LABELS[track],
    pathwayLabel: isBachelorsTrack
      ? typeof saved.pathway === 'string' && !['direct-bachelors', 'studienkolleg'].includes(saved.pathway)
        ? saved.pathway
        : PROFILE_CHECK_PATHWAY_LABELS[pathway]
      : null,
    answers,
    germanGrade: typeof saved.german_grade === 'string' ? saved.german_grade : null,
  };
}
