export const SERVICE_ADVANCE_AMOUNT = 5_000;

export const resolveServiceAdvanceAmount = (slug: string): number | null => {
  if (slug !== 'pay-after-admission' && slug !== 'pay-after-visa') return null;
  return SERVICE_ADVANCE_AMOUNT;
};

export const formatServiceAdvance = (amount: number) =>
  `₹${amount.toLocaleString('en-IN')} to begin`;