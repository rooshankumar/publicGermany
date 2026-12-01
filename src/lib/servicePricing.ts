export const SERVICE_ADVANCE_AMOUNT = 5_000;

export const resolveServiceAdvanceAmount = (amount: number | null | undefined) =>
  amount ?? SERVICE_ADVANCE_AMOUNT;

export const formatServiceAdvance = (amount: number) =>
  `₹${amount.toLocaleString('en-IN')} to begin`;