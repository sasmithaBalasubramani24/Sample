import {
  answersMatch,
  classifyDifficulty,
  computeProblemSummary,
  computeWeaknessReport,
  filterProblems,
  formatMathExpression,
  formatSolutionDisplay,
  getProblemStatus,
  getStatusMeta,
  getTopicColor,
  groupProblemsByTopic,
  identifyTopic,
  normalizeAnswer,
} from '../src/utils/mathUtils';
import { SAMPLE_PROBLEMS } from '../src/utils/sampleProblems';

describe('formatMathExpression', () => {
  test('normalises Unicode math operators and superscripts', () => {
    expect(formatMathExpression('  2×x  +  6 ＝ 14 ')).toBe('2*x + 6 = 14');
    expect(formatMathExpression('3/4 ÷ 1/2')).toBe('3/4 / 1/2');
    expect(formatMathExpression('x² − 5x + 6 = 0')).toBe('x^2 - 5x + 6 = 0');
  });

  test('fixes handwritten multiplication X and O/0 OCR glitches', () => {
    expect(formatMathExpression('6 X 7')).toBe('6 * 7');
    expect(formatMathExpression('2o + 5')).toBe('20 + 5');
  });

  test('keeps fractions tight and preserves negative numbers after equals', () => {
    expect(formatMathExpression('1/2 + 1/4')).toBe('1/2 + 1/4');
    expect(formatMathExpression('x = -4')).toBe('x = -4');
  });
});

describe('identifyTopic', () => {
  test('classifies core maths topics accurately', () => {
    expect(identifyTopic('Find the area of a rectangle with length 8 cm and width 5 cm')).toBe('Geometry');
    expect(identifyTopic('3/4 + 2/5')).toBe('Fractions');
    expect(identifyTopic('2x + 5 = 13')).toBe('Equations');
    expect(identifyTopic('Simplify 3x + 4x - 2')).toBe('Algebra');
    expect(identifyTopic('24 + 6 * 5')).toBe('Arithmetic');
  });
});

describe('classifyDifficulty', () => {
  test('distinguishes Easy, Medium, and Hard problems', () => {
    expect(classifyDifficulty('12 + 8')).toBe('Easy');
    expect(classifyDifficulty('2x + 5 = 13')).toBe('Medium');
    expect(classifyDifficulty('x^2 - 5x + 6 = 0')).toBe('Hard');
  });
});

describe('status badges and helpers', () => {
  test('maps solved to green, pending to orange, and incorrect to red', () => {
    expect(getStatusMeta('solved').color).toBe('#16A34A');
    expect(getStatusMeta('pending').color).toBe('#EA580C');
    expect(getStatusMeta('incorrect').color).toBe('#DC2626');
  });

  test('falls back to completed boolean when status is missing', () => {
    expect(getProblemStatus({ completed: true })).toBe('solved');
    expect(getProblemStatus({ completed: false })).toBe('pending');
    expect(getProblemStatus({ status: 'incorrect', completed: false })).toBe('incorrect');
  });

  test('returns a distinct topic color and fallback for unknown topics', () => {
    expect(getTopicColor('Algebra')).toBe('#7C3AED');
    expect(getTopicColor('UnknownTopic')).toBe('#475569');
  });
});

describe('groupProblemsByTopic', () => {
  test('groups problems into sections, hides empty topics, and reports counts', () => {
    const sections = groupProblemsByTopic(SAMPLE_PROBLEMS);
    expect(sections.length).toBeGreaterThanOrEqual(4);
    for (const section of sections) {
      expect(section.data.length).toBe(section.count);
      expect(section.count).toBeGreaterThan(0);
      expect(section.color).toMatch(/^#/);
    }
    const eqSection = sections.find((s) => s.title === 'Equations');
    expect(eqSection.count).toBe(2);
  });

  test('returns empty array when no problems exist', () => {
    expect(groupProblemsByTopic([])).toEqual([]);
  });
});

describe('filterProblems and computeProblemSummary', () => {
  test('filters by topic, difficulty, and status', () => {
    expect(filterProblems(SAMPLE_PROBLEMS, { topic: 'Algebra' }).length).toBe(1);
    expect(filterProblems(SAMPLE_PROBLEMS, { difficulty: 'Hard' }).length).toBe(1);
    expect(filterProblems(SAMPLE_PROBLEMS, { status: 'solved' }).length).toBe(3);
    expect(filterProblems(SAMPLE_PROBLEMS, { status: 'incorrect' }).length).toBe(2);
  });

  test('computes accurate summary counts and progress text', () => {
    const summary = computeProblemSummary(SAMPLE_PROBLEMS);
    expect(summary.total).toBe(6);
    expect(summary.solved).toBe(3);
    expect(summary.incorrect).toBe(2);
    expect(summary.pending).toBe(1);
    expect(summary.needsPractice).toBe(3);
    expect(summary.topicsCovered).toBe(5);
    expect(summary.progressText).toBe('3 of 6 problems solved');
  });
});

describe('computeWeaknessReport', () => {
  test('identifies strong and weak topics based on attempts and status', () => {
    const report = computeWeaknessReport(SAMPLE_PROBLEMS);
    expect(report.strongTopics.map((t) => t.topic)).toContain('Algebra');
    expect(report.strongTopics.map((t) => t.topic)).toContain('Arithmetic');
    expect(report.weakTopics.map((t) => t.topic)).toContain('Geometry');
    expect(report.recommendations.length).toBeGreaterThan(0);
  });
});

describe('answer matching and solution display logic', () => {
  test('normalises variable assignments, units, and equivalent fractions/decimals', () => {
    expect(normalizeAnswer('  x = 4 ')).toBe('4');
    expect(answersMatch('x = 4', '4')).toBe(true);
    expect(answersMatch('0.5', '1/2')).toBe(true);
    expect(answersMatch('40', '40 cm^2')).toBe(true);
    expect(answersMatch('3, 2', '2, 3')).toBe(true);
    expect(answersMatch('5', '4')).toBe(false);
  });

  test('hides steps and final answer until answerRevealed is true while revealing hints progressively', () => {
    const problem = SAMPLE_PROBLEMS[0];

    const initial = formatSolutionDisplay(problem, { hintsRevealed: 0, answerRevealed: false });
    expect(initial.visibleHints).toHaveLength(0);
    expect(initial.hasMoreHints).toBe(true);
    expect(initial.showAnswer).toBe(false);
    expect(initial.steps).toHaveLength(0);
    expect(initial.finalAnswer).toBe('');

    const oneHint = formatSolutionDisplay(problem, { hintsRevealed: 1, answerRevealed: false });
    expect(oneHint.visibleHints).toHaveLength(1);
    expect(oneHint.showAnswer).toBe(false);

    const revealed = formatSolutionDisplay(problem, { hintsRevealed: 3, answerRevealed: true });
    expect(revealed.showAnswer).toBe(true);
    expect(revealed.steps.length).toBe(problem.solutionSteps.length);
    expect(revealed.steps[0].number).toBe(1);
    expect(revealed.finalAnswer).toBe(problem.finalAnswer);
    expect(revealed.hasMoreHints).toBe(false);
  });
});
