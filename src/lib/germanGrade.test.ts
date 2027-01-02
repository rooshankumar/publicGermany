import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  calculateDirectBachelorGermanGrade,
  calculateModifiedBavarianGrade,
  calculateModifiedBavarianGradeOnScale,
  calculateWeightedGermanGrade,
  formatGermanGradeEstimate,
  getModifiedBavarianGradeValidationError,
} from './germanGrade';

describe('Modified Bavarian German grade conversion', () => {
  it('calculates obtained and passing grades on the same explicit scale', () => {
    assert.equal(calculateModifiedBavarianGradeOnScale('7.6', '10', '4'), 2.2);
    assert.equal(calculateModifiedBavarianGradeOnScale('74', '100', '35'), 2.2);
    assert.equal(calculateModifiedBavarianGradeOnScale('3.2', '4', '2'), 2.2);
  });

  it('rejects invalid same-scale grade values', () => {
    assert.equal(calculateModifiedBavarianGradeOnScale('7', '10', '8'), null);
    assert.equal(calculateModifiedBavarianGradeOnScale('11', '10', '4'), null);
    assert.equal(calculateModifiedBavarianGradeOnScale('8', '10', '10'), null);
    assert.equal(
      getModifiedBavarianGradeValidationError('7', '10', '8'),
      'Obtained grade must be at least the minimum passing grade.',
    );
  });

  it('converts a CGPA on a 10-point scale using the entered pass grade', () => {
    assert.equal(calculateModifiedBavarianGrade('6.18', '5.0'), 3.2);
  });

  it('recognizes percentages and explicit grading scales', () => {
    assert.equal(calculateModifiedBavarianGrade('78%', '40'), 2.1);
    assert.equal(calculateModifiedBavarianGrade('7.8 CGPA or 78%', '5'), 2.3);
    assert.equal(calculateModifiedBavarianGrade('3.0/4', '2.0'), 2.5);
  });

  it('truncates to one decimal without rounding', () => {
    assert.equal(calculateModifiedBavarianGrade('6.666666666666667/10', '2'), 2.2);
    assert.match(formatGermanGradeEstimate(2.2), /2\.2/);
  });

  it('calculates the 50/50 Bachelor grade only when both estimates are available', () => {
    const twelfthGrade = calculateModifiedBavarianGrade('84%', '33%');
    const firstYearGrade = calculateModifiedBavarianGrade('7.8/10', '5 CGPA');
    assert.equal(calculateWeightedGermanGrade(twelfthGrade, firstYearGrade), 2);
    assert.equal(calculateWeightedGermanGrade(twelfthGrade, null), null);
  });

  it('calculates the direct Bachelor estimate and requires both grades', () => {
    assert.equal(calculateDirectBachelorGermanGrade('70%', '40%', '6.0/10', '5 CGPA'), 2.9);
    assert.equal(calculateDirectBachelorGermanGrade('70%', '40%', '', '5 CGPA'), null);
  });

  it('does not calculate when the score or grading scale is invalid', () => {
    assert.equal(calculateModifiedBavarianGrade('pending', '5'), null);
    assert.equal(calculateModifiedBavarianGrade('8/10', '10'), null);
    assert.equal(calculateModifiedBavarianGrade('11/10', '5'), null);
  });
});
