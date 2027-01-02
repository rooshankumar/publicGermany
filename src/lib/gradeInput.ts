export type GradeScale = '10' | '100' | '4' | 'custom';
export type GradeInputMode = 'flexibleScale' | 'percentageOnly';

export interface GradeInputValue {
  scale: GradeScale;
  obtained: string;
  max: string;
  minPass: string;
  minPassCustom: boolean;
  pending: boolean;
}

export const FLEXIBLE_SCALE_OPTIONS: Array<{ value: GradeScale; label: string; max: string }> = [
  { value: '10', label: 'CGPA (out of 10)', max: '10' },
  { value: '100', label: 'Percentage (%)', max: '100' },
  { value: '4', label: '4.0 Scale', max: '4' },
  { value: 'custom', label: 'Custom', max: '' },
];

export function createGradeInputValue(
  mode: GradeInputMode,
  scale: GradeScale = mode === 'percentageOnly' ? '100' : '10',
): GradeInputValue {
  const resolvedScale = mode === 'percentageOnly' ? '100' : scale;
  return {
    scale: resolvedScale,
    obtained: '',
    max: FLEXIBLE_SCALE_OPTIONS.find((option) => option.value === resolvedScale)?.max ?? '',
    minPass: '',
    minPassCustom: false,
    pending: false,
  };
}

function formatNumber(value: string): string {
  return value.trim() && Number.isFinite(Number(value)) ? String(Number(value)) : '';
}

function getFormattedMax(value: GradeInputValue): string {
  return value.scale === '4' ? '4.0' : formatNumber(value.max);
}

export function formatGradeValue(value: GradeInputValue, field: 'obtained' | 'minPass'): string {
  if (value.pending) return 'Pending';
  const grade = field === 'minPass' && !value.minPassCustom
    ? value.minPass
    : formatNumber(value[field]);
  if (!grade || !getFormattedMax(value)) return '';
  return value.scale === '100'
    ? `${grade}%`
    : `${grade}/${getFormattedMax(value)}`;
}
