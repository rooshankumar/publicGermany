import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  FLEXIBLE_SCALE_OPTIONS,
  formatGradeValue,
  type GradeInputMode,
  type GradeInputValue,
  type GradeScale,
} from '@/lib/gradeInput';
type GradeInputSection = 'obtained' | 'minimumPass';

const FLEXIBLE_PASSING_OPTIONS: Record<Exclude<GradeScale, 'custom'>, string[]> = {
  '10': ['4.0', '4.5', '5.0', '5.5', '6.0'],
  '100': ['35', '40', '45', '50'],
  '4': ['1.0', '2.0'],
};

const PERCENTAGE_PASSING_OPTIONS = ['33', '35', '40', '50'];

interface GradeInputProps {
  mode: GradeInputMode;
  value: GradeInputValue;
  onChange: (value: GradeInputValue) => void;
  gradeLabel: string;
  section?: GradeInputSection;
  allowPending?: boolean;
  validationError?: string | null;
}

function getSuffix(value: GradeInputValue): string {
  if (value.scale === '100') return '%';
  if (value.scale === '4') return '/ 4.0';
  if (value.scale === 'custom') {
    return value.max && Number.isFinite(Number(value.max)) ? `/ ${String(Number(value.max))}` : '';
  }
  return '/ 10';
}

export function GradeInput({
  mode,
  value,
  onChange,
  gradeLabel,
  section = 'obtained',
  allowPending = false,
  validationError,
}: GradeInputProps) {
  const [scaleNotice, setScaleNotice] = useState('');
  const scale = mode === 'percentageOnly' ? '100' : value.scale;
  const effectiveValue = scale === value.scale
    ? value
    : { ...value, scale: '100' as const, max: '100' };
  const disabled = effectiveValue.pending;
  const suffix = getSuffix(effectiveValue);
  const passingOptions = mode === 'percentageOnly'
    ? PERCENTAGE_PASSING_OPTIONS
    : scale === 'custom'
      ? []
      : FLEXIBLE_PASSING_OPTIONS[scale];

  const updateScale = (nextScale: GradeScale, obtained = effectiveValue.obtained, notice = '') => {
    setScaleNotice(notice);
    onChange({
      ...effectiveValue,
      scale: nextScale,
      obtained,
      max: FLEXIBLE_SCALE_OPTIONS.find((option) => option.value === nextScale)?.max ?? '',
      minPass: '',
      minPassCustom: false,
    });
  };

  const updateObtained = (obtained: string) => {
    if (mode === 'flexibleScale' && scale === '10' && Number(obtained) > 10 && Number(obtained) <= 100) {
      updateScale('100', obtained, 'Switched to Percentage (%)');
      return;
    }
    if (mode === 'flexibleScale' && scale === '100' && Number(obtained) > 4 && Number(obtained) <= 10) {
      updateScale('10', obtained, 'Switched to CGPA (out of 10)');
      return;
    }
    setScaleNotice('');
    onChange({ ...effectiveValue, obtained });
  };

  const scalePillClass = (selected: boolean) => `rounded-full border px-3 py-2 text-sm transition-colors ${
    selected
      ? 'border-[#FF6A00] bg-[#FF6A00] text-white'
      : 'border-pg-sep bg-pg-bg2 text-pg-label2 hover:border-[#FF6A00]'
  }`;

  return (
    <div className="space-y-3">
      {section === 'obtained' && (
        <>
          {mode === 'flexibleScale' && (
            <div role="group" aria-label={`${gradeLabel} scale`} className="flex flex-wrap gap-2">
              {FLEXIBLE_SCALE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={scale === option.value}
                  className={scalePillClass(scale === option.value)}
                  onClick={() => updateScale(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
          {scale === 'custom' && mode === 'flexibleScale' && (
            <label className="block text-sm font-medium text-pg-label">
              Max scale *
              <Input
                className="mt-2"
                type="number"
                min="0.01"
                step="0.01"
                value={effectiveValue.max}
                onChange={(event) => onChange({ ...effectiveValue, max: event.target.value })}
                required={!disabled}
                disabled={disabled}
              />
            </label>
          )}
          {allowPending && (
            <label className="flex items-center gap-2 text-sm text-pg-label2">
              <Checkbox
                checked={effectiveValue.pending}
                onCheckedChange={(checked) => onChange({
                  ...effectiveValue,
                  pending: checked === true,
                })}
              />
              Results pending / credits incomplete
            </label>
          )}
          <label className="block text-sm font-medium text-pg-label">
            <span className="sr-only">{mode === 'percentageOnly' ? '12th percentage (%)' : gradeLabel}</span>
            <span className="mt-2 flex items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
              <Input
                className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                type="number"
                min="0"
                max={effectiveValue.max || undefined}
                step="0.01"
                value={effectiveValue.obtained}
                onChange={(event) => updateObtained(event.target.value)}
                required={!disabled}
                disabled={disabled}
              />
              <span className="shrink-0 pr-3 text-sm text-pg-label2">{suffix}</span>
            </span>
          </label>
          {scaleNotice && <p className="text-xs text-pg-label2" aria-live="polite">{scaleNotice}</p>}
          {mode === 'flexibleScale'
            && (scale === '10' || scale === '100')
            && Number(effectiveValue.obtained) > 0
            && Number(effectiveValue.obtained) <= 4
            && !disabled && (
              <p className="text-xs text-amber-600 dark:text-amber-400">
                Looks like a 4.0 scale or German GPA—please enter your original university score or switch to 4.0 Scale.
              </p>
            )}
        </>
      )}
      {section === 'minimumPass' && (
        <>
          <div role="group" aria-label="Minimum passing grade" className="flex flex-wrap gap-2">
            {passingOptions.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={!effectiveValue.minPassCustom && effectiveValue.minPass === option}
                className={scalePillClass(!effectiveValue.minPassCustom && effectiveValue.minPass === option)}
                disabled={disabled}
                onClick={() => onChange({ ...effectiveValue, minPass: option, minPassCustom: false })}
              >
                {scale === '100' ? `${option}%` : option}
              </button>
            ))}
            {scale !== 'custom' && (
              <button
                type="button"
                aria-pressed={effectiveValue.minPassCustom}
                className={scalePillClass(effectiveValue.minPassCustom)}
                disabled={disabled}
                onClick={() => onChange({ ...effectiveValue, minPass: '', minPassCustom: true })}
              >
                Custom
              </button>
            )}
          </div>
          {(effectiveValue.minPassCustom || scale === 'custom') && (
            <label className="block text-sm font-medium text-pg-label">
              Custom minimum passing grade{scale === '100' ? ' (%)' : ''}
              <span className="mt-2 flex items-center rounded-md border border-input bg-background">
                <Input
                  className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                  type="number"
                  min="0"
                  max={effectiveValue.max || undefined}
                  step="0.01"
                  value={effectiveValue.minPass}
                  onChange={(event) => onChange({
                    ...effectiveValue,
                    minPass: event.target.value,
                    minPassCustom: true,
                  })}
                  required={!disabled}
                  disabled={disabled}
                />
                <span className="shrink-0 pr-3 text-sm text-pg-label2">{suffix}</span>
              </span>
            </label>
          )}
          {validationError && (
            <p className="text-sm text-destructive" role="alert">{validationError}</p>
          )}
        </>
      )}
    </div>
  );
}
