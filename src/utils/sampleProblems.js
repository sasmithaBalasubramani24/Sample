/**
 * Six starter maths problems covering Algebra, Geometry, Arithmetic,
 * Fractions, and Equations so students can explore MathLens immediately.
 */

export const SAMPLE_PROBLEMS = [
  {
    id: 'sample-eq-1',
    question: '2x + 6 = 14',
    topic: 'Equations',
    difficulty: 'Medium',
    solutionSteps: [
      {
        title: 'Isolate the variable term',
        formula: '2x + 6 - 6 = 14 - 6',
        explanation: 'Subtract 6 from both sides to keep the equation balanced.',
      },
      {
        title: 'Simplify both sides',
        formula: '2x = 8',
        explanation: 'The +6 and -6 cancel out on the left side.',
      },
      {
        title: 'Solve for x',
        formula: 'x = 8 / 2 = 4',
        explanation: 'Divide both sides by 2 to find the value of x.',
      },
    ],
    finalAnswer: 'x = 4',
    hints: [
      'Your goal is to get x by itself on the left side.',
      'First undo the + 6 by subtracting 6 from both sides.',
      'Once you have 2x = 8, divide both sides by 2.',
    ],
    createdAt: '2026-12-19T10:15:00.000Z',
    completed: true,
    status: 'solved',
    userAnswer: '4',
    practiceAttempts: [{ question: '3x + 4 = 19', correct: true }],
  },
  {
    id: 'sample-alg-1',
    question: 'Simplify 3x + 5x - 2',
    topic: 'Algebra',
    difficulty: 'Easy',
    solutionSteps: [
      {
        title: 'Identify like terms',
        formula: '(3x + 5x) - 2',
        explanation: 'Group the terms that contain the variable x together.',
      },
      {
        title: 'Combine the coefficients',
        formula: '(3 + 5)x - 2 = 8x - 2',
        explanation: 'Add 3 and 5 to get 8x. Keep the constant -2 separate.',
      },
    ],
    finalAnswer: '8x - 2',
    hints: [
      'Look for terms that share the exact same variable.',
      'Can you add 3x and 5x together?',
      'Remember you cannot combine x-terms with the constant -2.',
    ],
    createdAt: '2026-12-19T14:30:00.000Z',
    completed: true,
    status: 'solved',
    userAnswer: '8x - 2',
    practiceAttempts: [{ question: 'Simplify 4x + 2x + 7', correct: true }],
  },
  {
    id: 'sample-geo-1',
    question: 'Find the area of a rectangle with length 8 cm and width 5 cm',
    topic: 'Geometry',
    difficulty: 'Medium',
    solutionSteps: [
      {
        title: 'Recall the area formula',
        formula: 'Area = length * width',
        explanation: 'The area of a rectangle equals its length multiplied by its width.',
      },
      {
        title: 'Substitute the given values',
        formula: 'Area = 8 * 5',
        explanation: 'Replace length with 8 and width with 5.',
      },
      {
        title: 'Calculate the result',
        formula: 'Area = 40 cm^2',
        explanation: 'Multiply 8 by 5 and include square centimetres as the unit.',
      },
    ],
    finalAnswer: '40 cm^2',
    hints: [
      'Think about how many 1 cm squares fit inside an 8 by 5 grid.',
      'Use the formula: Area = length * width.',
      'Multiply 8 by 5.',
    ],
    createdAt: '2026-12-20T09:00:00.000Z',
    completed: false,
    status: 'incorrect',
    userAnswer: '26',
    practiceAttempts: [{ question: 'Find the area of a rectangle with length 6 cm and width 4 cm', correct: false }],
  },
  {
    id: 'sample-frac-1',
    question: '1/2 + 1/4',
    topic: 'Fractions',
    difficulty: 'Medium',
    solutionSteps: [
      {
        title: 'Find a common denominator',
        formula: 'LCM(2, 4) = 4',
        explanation: 'Convert both fractions so they share the same bottom number (4).',
      },
      {
        title: 'Convert 1/2 to fourths',
        formula: '1/2 = 2/4',
        explanation: 'Multiply both numerator and denominator of 1/2 by 2.',
      },
      {
        title: 'Add the numerators',
        formula: '2/4 + 1/4 = 3/4',
        explanation: 'Keep the denominator 4 and add 2 + 1.',
      },
    ],
    finalAnswer: '3/4',
    hints: [
      'You cannot add fractions until their denominators match.',
      'Rewrite 1/2 as an equivalent fraction with denominator 4.',
      'Add the two numerators together and keep 4 on the bottom.',
    ],
    createdAt: '2026-12-20T16:45:00.000Z',
    completed: false,
    status: 'pending',
    userAnswer: '',
    practiceAttempts: [],
  },
  {
    id: 'sample-arith-1',
    question: '24 + 6 * 5',
    topic: 'Arithmetic',
    difficulty: 'Medium',
    solutionSteps: [
      {
        title: 'Apply order of operations (BODMAS)',
        formula: '6 * 5 = 30',
        explanation: 'Multiplication comes before addition.',
      },
      {
        title: 'Complete the addition',
        formula: '24 + 30 = 54',
        explanation: 'Add 24 to the product 30.',
      },
    ],
    finalAnswer: '54',
    hints: [
      'Remember BODMAS / PEMDAS — do not just go left to right.',
      'Compute 6 * 5 first.',
      'Now add 24 to your product.',
    ],
    createdAt: '2026-12-21T11:20:00.000Z',
    completed: true,
    status: 'solved',
    userAnswer: '54',
    practiceAttempts: [{ question: '15 + 4 * 3', correct: true }],
  },
  {
    id: 'sample-eq-2',
    question: 'x^2 - 5x + 6 = 0',
    topic: 'Equations',
    difficulty: 'Hard',
    solutionSteps: [
      {
        title: 'Identify quadratic coefficients',
        formula: 'a = 1, b = -5, c = 6',
        explanation: 'Compare the equation to the standard form ax^2 + bx + c = 0.',
      },
      {
        title: 'Factor the quadratic expression',
        formula: '(x - 2)(x - 3) = 0',
        explanation: 'Find two numbers that multiply to +6 and add up to -5: those are -2 and -3.',
      },
      {
        title: 'Apply the zero product property',
        formula: 'x - 2 = 0  or  x - 3 = 0',
        explanation: 'If a product equals 0, at least one of its factors must be 0.',
      },
      {
        title: 'Solve for both roots',
        formula: 'x = 2, 3',
        explanation: 'Both x = 2 and x = 3 satisfy the original equation.',
      },
    ],
    finalAnswer: '2, 3',
    hints: [
      'This is a quadratic equation of the form x^2 + bx + c = 0.',
      'Look for two numbers whose product is 6 and whose sum is -5.',
      'Try factoring it into (x - p)(x - q) = 0.',
    ],
    createdAt: '2026-12-21T18:10:00.000Z',
    completed: false,
    status: 'incorrect',
    userAnswer: '2',
    practiceAttempts: [],
  },
];

export default SAMPLE_PROBLEMS;
