import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getUniqueReviewUniversityNames } from './reviewUniversities';

describe('review university names', () => {
  it('splits combined names, trims whitespace and removes duplicates', () => {
    assert.deepEqual(
      getUniqueReviewUniversityNames([
        'RPTU; University of Siegen',
        ' University of Siegen ',
        'TU Ilmenau',
        null,
        '',
      ]),
      ['RPTU', 'University of Siegen', 'TU Ilmenau'],
    );
  });

  it('uses RPTU as the single display name for its long and short forms', () => {
    assert.deepEqual(
      getUniqueReviewUniversityNames([
        'RPTU University Kaiserslautern-Landau',
        'RPTU',
      ]),
      ['RPTU'],
    );
  });
});
