export const SERVICE_ADVANCE_AMOUNT = 5_000;

export const SERVICE_PACKAGES = {
  admissionStandard: { name: 'Admission standard', price: 40_000 },
  admissionPayLater: { name: 'Admission pay after admission', price: 60_000, advance: 5_000, balance: 55_000 },
  visaStandard: { name: 'Visa standard', price: 20_000 },
  visaPayLater: { name: 'Visa pay after visa', price: 25_000, advance: 5_000, balance: 20_000 },
  combinedStandard: { name: 'Admission + Visa standard', price: 55_000 },
  combinedPayLater: { name: 'Admission + Visa pay later', price: 85_000 },
} as const;

export const ADMISSION_DEFINITION =
  'Admission means the first admission offer from the agreed shortlist. The balance is due before the next stage.';

export const REFUND_SUMMARY =
  'Before onboarding, cancellation is eligible for a full refund. After onboarding, post-onboarding withdrawal generally makes 50% of the selected admission or visa fee payable, regardless of payment path.';

export const PAY_AFTER_ADMISSION_ROLLOVER =
  'If no admission is received for the agreed intake, Pay After Admission rolls to the next intake with no extra advance.';

export const PAY_AFTER_ADMISSION_PATH_A_RULE =
  'Path A uses a new admission charge for a later intake.';

export const INDIVIDUAL_SERVICES = [
  { name: 'Profile evaluation', price: 1_000 },
  { name: 'SOP', price: 2_500 },
  { name: 'Document review', price: 2_500 },
  { name: 'CV', price: 3_000 },
  { name: 'LOR', price: 3_000 },
  { name: 'Visa SOP', price: 4_000 },
  { name: 'Shortlisting', price: 5_000 },
  { name: 'VFS booking', price: 5_000 },
] as const;

export const STUDY_COST = {
  minimumLakh: 15.9,
  maximumLakh: 16.8,
  exchangeRate: 102,
  checkedDate: '27 December 2026',
} as const;

export const resolveServiceAdvanceAmount = (slug: string): number | null => {
  if (slug !== 'pay-after-admission' && slug !== 'pay-after-visa') return null;
  return SERVICE_ADVANCE_AMOUNT;
};

export const formatServiceAdvance = (amount: number) =>
  `₹${amount.toLocaleString('en-IN')} to begin`;