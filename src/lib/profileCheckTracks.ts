export type ProfileCheckTrack = 'masters' | 'bachelor';
export type ProfileCheckPathway = string;
export type ProfileCheckGroup = 'Academics' | 'Profile';
export type ProfileCheckQuestion = {
  key: string;
  label: string;
  prompt: string;
  group: ProfileCheckGroup;
  control: 'text' | 'textarea' | 'select';
  options?: readonly string[];
  example?: string;
};

export const PROFILE_CHECK_TRACK_LABELS: Record<ProfileCheckTrack, string> = {
  masters: 'Master’s',
  bachelor: 'Bachelor’s / Studienkolleg',
};

export const STUDIENKOLLEG_PATHWAY = 'Studienkolleg (STK)';
export const DIRECT_BACHELOR_PATHWAY = 'Direct Bachelor’s';
export const PROFILE_CHECK_WARNING =
  "If you provide wrong or dummy WhatsApp or email details, please don't expect a reply from our side. Thank you.";

const passingGradeOptions = ['4 CGPA', '5 CGPA', '40%', '50%'] as const;
const sharedProfileQuestions = (coursePrompt: string): ProfileCheckQuestion[] => [
  {
    key: 'ielts',
    label: 'IELTS',
    prompt: 'IELTS score?',
    group: 'Profile',
    control: 'select',
    options: ['Less than 6.0', '6.5', 'More than 7.0'],
  },
  {
    key: 'german_level',
    label: 'German level',
    prompt: 'German level?',
    group: 'Profile',
    control: 'select',
    options: ['None', 'A1', 'A2', 'B1', 'B2'],
  },
  {
    key: 'target_course',
    label: 'Target course',
    prompt: coursePrompt,
    group: 'Profile',
    control: 'text',
    example: 'Computer Science',
  },
  {
    key: 'aps',
    label: 'APS',
    prompt: 'APS done?',
    group: 'Profile',
    control: 'select',
    options: ['Yes', 'No', 'Applied'],
  },
  {
    key: 'work_experience',
    label: 'Work experience',
    prompt: 'Work experience?',
    group: 'Profile',
    control: 'select',
    options: ['Fresher', '1 year', '2+ years'],
  },
  {
    key: 'target_intake',
    label: 'Target intake',
    prompt: 'Target intake?',
    group: 'Profile',
    control: 'select',
    options: ['Summer 2027', 'Winter 2027', 'Summer 2028', 'Winter 2028'],
  },
  {
    key: 'backlogs_gap',
    label: 'Backlogs / study gap',
    prompt: 'Any backlogs or study gap?',
    group: 'Profile',
    control: 'textarea',
    example: 'No backlogs, 1-year study gap',
  },
];

const masterQuestions: ProfileCheckQuestion[] = [
  {
    key: 'master_degree',
    label: 'Bachelor’s degree and university',
    prompt: 'Your Bachelor’s degree and university name?',
    group: 'Academics',
    control: 'text',
    example: 'B.Tech in Computer Science, Delhi University',
  },
  {
    key: 'master_grade',
    label: 'Bachelor’s marks and scale',
    prompt: 'Your CGPA/percentage and maximum scale?',
    group: 'Academics',
    control: 'text',
    example: '6.18/10, 78%, or 3.2/4',
  },
  {
    key: 'master_duration',
    label: 'Bachelor’s degree duration',
    prompt: 'Degree duration?',
    group: 'Academics',
    control: 'select',
    options: ['3 years', '4 years'],
  },
  {
    key: 'master_credits',
    label: 'Total credits',
    prompt: 'Total credits in your degree?',
    group: 'Academics',
    control: 'text',
    example: '160 credits',
  },
  {
    key: 'master_passing',
    label: 'Minimum passing grade',
    prompt: 'Minimum passing grade on that same scale?',
    group: 'Academics',
    control: 'select',
    options: passingGradeOptions,
  },
  ...sharedProfileQuestions("Which Master's course do you want in Germany?"),
];

const bachelorBaseQuestions: ProfileCheckQuestion[] = [
  {
    key: 'pathway',
    label: 'Bachelor’s pathway',
    prompt: 'Which Bachelor’s pathway are you considering?',
    group: 'Academics',
    control: 'select',
    options: [STUDIENKOLLEG_PATHWAY, DIRECT_BACHELOR_PATHWAY],
  },
  {
    key: 'class12_board',
    label: '12th board / stream',
    prompt: 'Your 12th board and stream?',
    group: 'Academics',
    control: 'text',
    example: 'CBSE, Science',
  },
  {
    key: 'class12_marks',
    label: '12th marks',
    prompt: 'Your 12th marks or percentage (out of 100)?',
    group: 'Academics',
    control: 'text',
    example: '84%',
  },
  {
    key: 'class12_passing',
    label: 'Minimum passing mark in 12th',
    prompt: 'Minimum passing mark in 12th?',
    group: 'Academics',
    control: 'select',
    options: ['33%', '35%', '40%', '50%'],
  },
];

const directBachelorQuestions: ProfileCheckQuestion[] = [
  {
    key: 'firstyear_degree',
    label: '1st-year Bachelor’s degree and university',
    prompt: 'Your 1st-year Bachelor’s degree and university name?',
    group: 'Academics',
    control: 'text',
    example: 'B.Sc. Computer Science, Delhi University',
  },
  {
    key: 'firstyear_marks',
    label: '1st-year marks and scale',
    prompt: 'Your 1st-year CGPA/percentage and maximum scale?',
    group: 'Academics',
    control: 'text',
    example: '7.8/10 or 75%',
  },
  {
    key: 'firstyear_passing',
    label: 'Minimum passing grade in 1st year',
    prompt: 'Minimum passing grade on that same scale?',
    group: 'Academics',
    control: 'select',
    options: passingGradeOptions,
  },
];

export function getProfileCheckQuestions(
  track: ProfileCheckTrack,
  pathway: ProfileCheckPathway,
): ProfileCheckQuestion[] {
  if (track === 'masters') return masterQuestions;

  return [
    ...bachelorBaseQuestions,
    ...(pathway === DIRECT_BACHELOR_PATHWAY ? directBachelorQuestions : []),
    ...sharedProfileQuestions("Which Bachelor's course do you want in Germany?"),
  ];
}