import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createGradeInputValue, formatGradeValue } from './gradeInput';

describe('Grade input formatting', () => {
  it('formats grades and passing marks with the selected scale', () => {
    const cgpa = { ...createGradeInputValue('flexibleScale'), obtained: '7.6', minPass: '5.0' };
    const percentage = { ...createGradeInputValue('percentageOnly'), obtained: '74', minPass: '35' };
    const fourPoint = { ...createGradeInputValue('flexibleScale', '4'), obtained: '3.2', minPass: '2.0' };

    assert.equal(formatGradeValue(cgpa, 'obtained'), '7.6/10');
    assert.equal(formatGradeValue(cgpa, 'minPass'), '5.0/10');
    assert.equal(formatGradeValue(percentage, 'obtained'), '74%');
    assert.equal(formatGradeValue(percentage, 'minPass'), '35%');
    assert.equal(formatGradeValue(fourPoint, 'obtained'), '3.2/4.0');
    assert.equal(formatGradeValue(fourPoint, 'minPass'), '2.0/4.0');
  });

  it('formats pending results and leaves incomplete custom grades blank', () => {
    const pending = { ...createGradeInputValue('flexibleScale'), pending: true };
    const custom = {
      ...createGradeInputValue('flexibleScale', 'custom'),
      obtained: '8',
      minPass: '5',
      minPassCustom: true,
    };

    assert.equal(formatGradeValue(pending, 'obtained'), 'Pending');
    assert.equal(formatGradeValue(pending, 'minPass'), 'Pending');
    assert.equal(formatGradeValue(custom, 'obtained'), '');
    assert.equal(formatGradeValue(custom, 'minPass'), '');
  });
});
