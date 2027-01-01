import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { calculateDirectBachelorGermanGrade, calculateModifiedBavarianGrade, formatGermanGradeEstimate } from './germanGrade';

describe('Modified Bavarian German grade conversion', () => {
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

  it('does not calculate when the score or grading scale is invalid', () => {
    assert.equal(calculateModifiedBavarianGrade('pending', '5'), null);
    assert.equal(calculateModifiedBavarianGrade('8/10', '10'), null);
    assert.equal(calculateModifiedBavarianGrade('11/10', '5'), null);
  });

  it('weights the 12th and first-year German grades equally for Direct Bachelor’s', () => {
    assert.equal(calculateDirectBachelorGermanGrade('70%', '40%', '6.0/10', '5 CGPA'), 2.9);
  });

  it('requires both component grades for the Direct Bachelor’s estimate', () => {
    assert.equal(calculateDirectBachelorGermanGrade('70%', '40%', '', '5 CGPA'), null);
  });
});
