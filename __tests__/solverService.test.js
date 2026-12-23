import { generateSimilarProblems, solveMathProblem } from '../src/services/solverService';

describe('solverService', () => {
  test('solves linear equations accurately', async () => {
    const res = await solveMathProblem('2x + 6 = 14', { apiUrl: '' });
    expect(res.topic).toBe('Equations');
    expect(res.finalAnswer).toBe('x = 4');
    expect(res.solutionSteps.length).toBeGreaterThanOrEqual(2);
    expect(res.hints.length).toBeGreaterThanOrEqual(2);
  });

  test('solves quadratic equations accurately', async () => {
    const res = await solveMathProblem('x^2 - 5x + 6 = 0', { apiUrl: '' });
    expect(res.topic).toBe('Equations');
    expect(res.difficulty).toBe('Hard');
    expect(res.finalAnswer).toBe('2, 3');
  });

  test('solves fraction arithmetic with simplification', async () => {
    const res = await solveMathProblem('1/2 + 1/4', { apiUrl: '' });
    expect(res.topic).toBe('Fractions');
    expect(res.finalAnswer).toBe('3/4');

    const divRes = await solveMathProblem('2/3 / 4/9', { apiUrl: '' });
    expect(divRes.finalAnswer).toBe('3/2');
  });

  test('solves arithmetic expressions using BODMAS', async () => {
    const res = await solveMathProblem('24 + 6 * 5', { apiUrl: '' });
    expect(res.topic).toBe('Arithmetic');
    expect(res.finalAnswer).toBe('54');
  });

  test('simplifies algebraic expressions', async () => {
    const res = await solveMathProblem('Simplify 3x + 5x - 2', { apiUrl: '' });
    expect(res.topic).toBe('Algebra');
    expect(res.finalAnswer).toBe('8x - 2');
  });

  test('solves geometry word problems', async () => {
    const res = await solveMathProblem(
      'Find the area of a rectangle with length 8 cm and width 5 cm',
      { apiUrl: '' }
    );
    expect(res.topic).toBe('Geometry');
    expect(res.finalAnswer).toBe('40 cm^2');
  });

  test('handles remote API errors cleanly', async () => {
    const failingFetch = jest.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(
      solveMathProblem('2x + 6 = 14', {
        apiUrl: 'https://api.example.com/solve',
        fetchImpl: failingFetch,
      })
    ).rejects.toThrow(/503/);
  });

  test('generates similar practice problems matching topic and difficulty', () => {
    const similar = generateSimilarProblems(
      { question: '2x + 6 = 14', topic: 'Equations', difficulty: 'Medium' },
      3
    );
    expect(similar).toHaveLength(3);
    expect(similar.every((p) => p.topic === 'Equations' && p.difficulty === 'Medium')).toBe(true);
    expect(similar.every((p) => p.answer && p.explanation)).toBe(true);
  });
});
