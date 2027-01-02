function parseNumber(value: string): number | null {
  const normalized = value.replace(/(\d),(\d)/g, '$1.$2');
  const match = normalized.match(/\d+(?:\.\d+)?/);
  if (!match) return null;
  const number = Number(match[0]);
  return Number.isFinite(number) ? number : null;
}

function parseGradeAndScale(value: string): { grade: number; maxGrade: number } | null {
  const normalized = value.replace(/(\d),(\d)/g, '$1.$2');
  const gradeAndScale = normalized.match(/(\d+(?:\.\d+)?)\s*(?:\/|out of)\s*(\d+(?:\.\d+)?)/i);

  if (gradeAndScale) {
    return { grade: Number(gradeAndScale[1]), maxGrade: Number(gradeAndScale[2]) };
  }

  const firstNumber = normalized.match(/\d+(?:\.\d+)?/);
  if (!firstNumber || firstNumber.index === undefined) return null;
  const grade = Number(firstNumber[0]);
  const followingText = normalized.slice(firstNumber.index + firstNumber[0].length);
  const nextNumberIndex = followingText.search(/\d/);
  const gradeContext = nextNumberIndex === -1 ? followingText : followingText.slice(0, nextNumberIndex);
  const explicitScale = normalized.match(/(?:max(?:imum)?(?:\s+(?:grade|scale))?|scale)\s*(?:is|:|=)?\s*(\d+(?:\.\d+)?)/i);
  const maxGrade = explicitScale
    ? Number(explicitScale[1])
    : /%|percent/i.test(gradeContext) || (!/\b(?:cgpa|gpa)\b/i.test(gradeContext) && grade > 10)
      ? 100
      : 10;

  return { grade, maxGrade };
}

export function calculateModifiedBavarianGrade(
  gradeAnswer: string,
  passingGradeAnswer: string,
): number | null {
  const result = parseGradeAndScale(gradeAnswer);
  const passingGrade = parseNumber(passingGradeAnswer);
  if (!result || passingGrade === null) return null;

  const { grade, maxGrade } = result;
  if (
    maxGrade <= passingGrade
    || passingGrade < 0
    || grade < 0
    || grade > maxGrade
  ) {
    return null;
  }

  const germanGrade = 1 + (3 * (maxGrade - grade)) / (maxGrade - passingGrade);
  return Math.trunc((germanGrade + Number.EPSILON) * 10) / 10;
}

export function getModifiedBavarianGradeValidationError(
  obtainedAnswer: string,
  maxAnswer: string,
  passingGradeAnswer: string,
): string | null {
  const obtained = obtainedAnswer.trim() ? Number(obtainedAnswer) : null;
  const max = maxAnswer.trim() ? Number(maxAnswer) : null;
  const passingGrade = passingGradeAnswer.trim() ? Number(passingGradeAnswer) : null;

  if (max !== null && (!Number.isFinite(max) || max <= 0)) {
    return 'Maximum scale must be greater than 0.';
  }
  if (obtained !== null && (!Number.isFinite(obtained) || obtained < 0)) {
    return 'Obtained grade must be 0 or higher.';
  }
  if (passingGrade !== null && (!Number.isFinite(passingGrade) || passingGrade < 0)) {
    return 'Minimum passing grade must be 0 or higher.';
  }
  if (obtained !== null && max !== null && obtained > max) {
    return 'Obtained grade cannot exceed the maximum scale.';
  }
  if (passingGrade !== null && max !== null && passingGrade >= max) {
    return 'Minimum passing grade must be below the maximum scale.';
  }
  if (obtained !== null && passingGrade !== null && obtained < passingGrade) {
    return 'Obtained grade must be at least the minimum passing grade.';
  }
  return null;
}

export function calculateModifiedBavarianGradeOnScale(
  obtainedAnswer: string,
  maxAnswer: string,
  passingGradeAnswer: string,
): number | null {
  if (
    !obtainedAnswer.trim()
    || !maxAnswer.trim()
    || !passingGradeAnswer.trim()
    || getModifiedBavarianGradeValidationError(obtainedAnswer, maxAnswer, passingGradeAnswer)
  ) {
    return null;
  }

  const obtained = Number(obtainedAnswer);
  const max = Number(maxAnswer);
  const passingGrade = Number(passingGradeAnswer);
  const germanGrade = 1 + (3 * (max - obtained)) / (max - passingGrade);
  return Math.trunc((germanGrade + Number.EPSILON) * 10) / 10;
}

export function calculateDirectBachelorGermanGrade(
  class12GradeAnswer: string,
  class12PassingGradeAnswer: string,
  firstYearGradeAnswer: string,
  firstYearPassingGradeAnswer: string,
): number | null {
  const class12Grade = calculateModifiedBavarianGrade(class12GradeAnswer, class12PassingGradeAnswer);
  const firstYearGrade = calculateModifiedBavarianGrade(firstYearGradeAnswer, firstYearPassingGradeAnswer);
  if (class12Grade === null || firstYearGrade === null) return null;

  return Math.trunc((((class12Grade + firstYearGrade) / 2) + Number.EPSILON) * 10) / 10;
}

export function formatGermanGradeEstimate(grade: number | null): string {
  return grade === null
    ? 'German grade estimate: Could not calculate; please check the grade scale and minimum passing grade.'
    : `German grade estimate: ${grade.toFixed(1)} (Modified Bavarian Formula; truncated to one decimal).`;
}

export function calculateWeightedGermanGrade(firstGrade: number | null, secondGrade: number | null): number | null {
  if (firstGrade === null || secondGrade === null) return null;
  return Math.trunc(((firstGrade + secondGrade) / 2 + Number.EPSILON) * 10) / 10;
}
