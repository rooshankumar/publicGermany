export const SERVICE_ADVANCE_AMOUNT = 5_000;

export const resolveServiceAdvanceAmount = (
  slug: string,
  amount: number | null | undefined,
): number | null => {
  if (slug !== 'pay-after-admission' && slug !== 'pay-after-visa') return null;
  return amount ?? SERVICE_ADVANCE_AMOUNT;
};

export const formatServiceAdvance = (amount: number) =>
  `₹${amount.toLocaleString('en-IN')} to begin`;