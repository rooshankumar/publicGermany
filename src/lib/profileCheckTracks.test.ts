import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  getProfileCheckQuestions,
  makeEmptyAnswers,
  readSavedProfileCheckDetails,
} from './profileCheckTracks';

describe('Profile Check tracks', () => {
  it('creates an empty answer for every question on each track and pathway', () => {
    for (const [track, pathway] of [
      ['masters', 'studienkolleg'],
      ['bachelors', 'studienkolleg'],
      ['bachelors', 'direct-bachelors'],
    ] as const) {
      const questions = getProfileCheckQuestions(track, pathway);
      const answers = makeEmptyAnswers(track, pathway);
      assert.deepEqual(Object.keys(answers).sort(), questions.map(({ key }) => key).sort());
      assert.ok(Object.values(answers).every((answer) => answer === ''));
    }
  });

  it('offers Not required for Bachelor IELTS while keeping the Masters choices unchanged', () => {
    const bachelorsIelts = getProfileCheckQuestions('bachelors', 'studienkolleg')
      .find(({ key }) => key === 'ielts');
    const mastersIelts = getProfileCheckQuestions('masters', 'studienkolleg')
      .find(({ key }) => key === 'ielts');
    assert.ok(bachelorsIelts?.options?.includes('Not required'));
    assert.ok(bachelorsIelts?.options?.includes('6.0'));
    assert.ok(bachelorsIelts?.options?.includes('7.0'));
    assert.ok(mastersIelts?.options?.includes('6.0'));
    assert.ok(mastersIelts?.options?.includes('7.0'));
    assert.ok(!mastersIelts?.options?.includes('Not required'));
  });

  it('reads legacy submissions and safely returns saved track and answers', () => {
    const legacy = readSavedProfileCheckDetails({
      q1: "Your Bachelor's degree and university name?\r\nB.Tech, Delhi University",
      german_grade: 'German grade estimate: 2.4',
    });
    assert.equal(legacy.trackLabel, "Master's");
    assert.equal(legacy.answers[0].answer, 'B.Tech, Delhi University');
    assert.equal(legacy.germanGrade, 'German grade estimate: 2.4');

    const bachelors = readSavedProfileCheckDetails({
      track: 'bachelors',
      pathway: 'direct-bachelors',
      answers: { twelfth_marks: '84%' },
    });
    assert.equal(bachelors.trackLabel, "Bachelor's / Studienkolleg");
    assert.equal(bachelors.pathwayLabel, "Direct Bachelor's");
    assert.equal(bachelors.answers.find(({ prompt }) => prompt.includes('12th marks'))?.answer, '84%');
  });

  it('reads profile-check submissions saved with response rows', () => {
    const saved = readSavedProfileCheckDetails({
      track: "Bachelor's / Studienkolleg",
      pathway: 'Direct Bachelor’s',
      responses: [
        { label: '12th marks', answer: '84%' },
        { label: 'IELTS', answer: 'Not required' },
      ],
      german_grade: 'German GPA estimate: 2.4',
    });

    assert.equal(saved.trackLabel, "Bachelor's / Studienkolleg");
    assert.equal(saved.pathwayLabel, 'Direct Bachelor’s');
    assert.deepEqual(saved.answers, [
      { prompt: '12th marks', answer: '84%' },
      { prompt: 'IELTS', answer: 'Not required' },
    ]);
    assert.equal(saved.germanGrade, 'German GPA estimate: 2.4');
  });
});
