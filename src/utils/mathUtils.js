/**
 * MathLens helper utilities for topic classification, difficulty estimation,
 * expression formatting, grouping, status badges, summary metrics, and
 * solution display logic.
 *
 * Pure JavaScript module (no React Native runtime dependencies) so it can be
 * thoroughly unit-tested in Node with Jest.
 */

export const TOPICS = ['Algebra', 'Geometry', 'Arithmetic', 'Fractions', 'Equations'];

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const PROBLEM_STATUSES = {
  SOLVED: 'solved',
  PENDING: 'pending',
  INCORRECT: 'incorrect',
};

export const TOPIC_COLORS = {
  Algebra: '#7C3AED',
  Geometry: '#0891B2',
  Arithmetic: '#2563EB',
  Fractions: '#D97706',
  Equations: '#DB2777',
  General: '#475569',
};

export const STATUS_META = {
  solved: {
    key: 'solved',
    label: 'Solved',
    color: '#16A34A',
    backgroundColor: '#DCFCE7',
    icon: 'checkmark-circle',
  },
  pending: {
    key: 'pending',
    label: 'Pending',
    color: '#EA580C',
    backgroundColor: '#FFEDD5',
    icon: 'time',
  },
  incorrect: {
    key: 'incorrect',
    label: 'Needs Practice',
    color: '#DC2626',
    backgroundColor: '#FEE2E2',
    icon: 'close-circle',
  },
};

/**
 * Returns the badge colour assigned to a maths topic.
 *
 * @param {string} topic
 * @returns {string} Hex colour string.
 * @example
 * getTopicColor('Algebra') // '#7C3AED'
 */
export function getTopicColor(topic) {
  return TOPIC_COLORS[topic] || TOPIC_COLORS.General;
}

/**
 * Format and normalise a raw or OCR-recognised mathematical expression.
 * Cleans Unicode operators, stray whitespace, common handwritten OCR confusions
 * (e.g. '÷', '×', '−', superscripts), and repeated operators.
 *
 * @param {string} raw Raw expression text from OCR or user input.
 * @returns {string} Cleaned, readable mathematical expression.
 * @example
 * formatMathExpression('  2×x  +  6 ＝ 14 ') // '2*x + 6 = 14'
 * formatMathExpression('3/4 ÷ 1/2') // '3/4 / 1/2'
 * formatMathExpression('x² + 5x + 6 = 0') // 'x^2 + 5x + 6 = 0'
 */
export function formatMathExpression(raw = '') {
  if (raw === null || raw === undefined) return '';
  let text = String(raw);

  // Convert Unicode math symbols and full-width characters to ASCII equivalents
  text = text
    .replace(/[\u00D7\u22C5\u00B7]/g, '*') // × · ⋅ -> *
    .replace(/[\u00F7]/g, '/') // ÷ -> /
    .replace(/[\u2212\u2013\u2014]/g, '-') // − – — -> -
    .replace(/[\uFF1D]/g, '=') // ＝ -> =
    .replace(/[\uFF0B]/g, '+') // ＋ -> +
    .replace(/[\uFF08]/g, '(') // （ -> (
    .replace(/[\uFF09]/g, ')') // ） -> )
    .replace(/\u00B2/g, '^2') // ² -> ^2
    .replace(/\u00B3/g, '^3') // ³ -> ^3
    .replace(/\u00BD/g, '1/2') // ½ -> 1/2
    .replace(/\u00BC/g, '1/4') // ¼ -> 1/4
    .replace(/\u00BE/g, '3/4') // ¾ -> 3/4
    .replace(/\u221A/g, 'sqrt'); // √ -> sqrt

  // Normalise handwritten "X" used between digits as multiplication (e.g., "6 X 7" -> "6 * 7")
  text = text.replace(/(\d)\s+[xX]\s+(\d)/g, '$1 * $2');

  // Fix common OCR confusion: letter O or o adjacent to digits in pure numeric context
  text = text.replace(/(\d)[oO]/g, '$10').replace(/[oO](\d)/g, '0$1');

  // Collapse repeated whitespace and trim
  text = text.replace(/\s+/g, ' ').trim();

  // Normalise spacing around binary operators in simple expressions
  // Keep fraction slashes tight (e.g., "3/4") while spacing "+", "=", and " - "
  text = text
    .replace(/\s*=\s*/g, ' = ')
    .replace(/\s*\+\s*/g, ' + ')
    .replace(/(\S)\s*-\s*(\S)/g, (match, left, right, offset, whole) => {
      // Preserve space after '=' while keeping the negative sign attached to the number
      if (left === '=') return `= -${right}`;
      // Preserve negative signs right after '(' or operator
      if ('(+*/^'.includes(left)) return `${left}-${right}`;
      // Preserve negative sign at start of string
      if (offset === 0 && /[a-zA-Z0-9]/.test(left) === false) return `${left}-${right}`;
      // Preserve words like "topic-wise"
      if (/[a-zA-Z]/.test(left) && /[a-zA-Z]/.test(right) && left !== 'x' && right !== 'x') {
        const before = whole.slice(Math.max(0, offset - 3), offset + 1);
        if (/[a-zA-Z]{2}/.test(before)) return `${left}-${right}`;
      }
      return `${left} - ${right}`;
    })
    .replace(/\s{2,}/g, ' ')
    .trim();

  return text;
}

/**
 * Identify the maths topic for a given question text.
 *
 * @param {string} question Maths question or expression.
 * @returns {'Algebra' | 'Geometry' | 'Arithmetic' | 'Fractions' | 'Equations'}
 * @example
 * identifyTopic('Find the area of a rectangle with length 8 and width 5') // 'Geometry'
 * identifyTopic('3/4 + 2/5') // 'Fractions'
 * identifyTopic('2x + 5 = 13') // 'Equations'
 * identifyTopic('Simplify 3x + 4x - 2') // 'Algebra'
 * identifyTopic('24 + 18 * 3') // 'Arithmetic'
 */
export function identifyTopic(question = '') {
  const text = formatMathExpression(question).toLowerCase();

  if (!text) return 'Arithmetic';

  // Geometry keywords take high precedence for word problems
  if (
    /\b(area|perimeter|circumference|radius|diameter|triangle|rectangle|square|circle|angle|pythagor|hypotenuse|volume|surface area|polygon)\b/.test(
      text
    )
  ) {
    return 'Geometry';
  }

  // Fractions: "a/b" patterns where denominator is numeric, or fraction wording
  const hasFractionKeyword = /\b(fraction|numerator|denominator|mixed number|reciprocal)\b/.test(text);
  const hasNumericFraction = /\b\d+\s*\/\s*\d+\b/.test(text);
  const hasVariable = /[a-z]/i.test(text.replace(/\b(of|and|the|solve|simplify|find|calculate|what|is|for|evaluate)\b/gi, ''));
  if (hasFractionKeyword || (hasNumericFraction && !text.includes('='))) {
    return 'Fractions';
  }

  // Equations: equality sign with a variable or explicit "solve ... ="
  if (text.includes('=') && (hasVariable || /\bsolve\b/.test(text))) {
    return 'Equations';
  }

  // Explicit algebra keywords or variable expressions without '='
  if (
    /\b(simplify|expand|factor|factorise|factorize|polynomial|expression|quadratic|linear|substitute|evaluate.*when|coefficient)\b/.test(
      text
    ) ||
    /\d*[xyzabn]\s*(\^\s*\d+)?/i.test(text.replace(/\b(area|and|by|in|an|on|at|to|of|is|as)\b/gi, ''))
  ) {
    // Make sure plain arithmetic word problems without variables don't misclassify
    if (/[a-z]/.test(text.replace(/\b(find|calculate|compute|what|is|the|sum|difference|product|quotient|plus|minus|times|divided|by|of|and)\b/g, ''))) {
      return 'Algebra';
    }
  }

  if (hasNumericFraction) {
    return 'Fractions';
  }

  return 'Arithmetic';
}

/**
 * Classify difficulty level of a maths problem based on structure and topic cues.
 *
 * @param {string} question Maths question or expression.
 * @returns {'Easy' | 'Medium' | 'Hard'}
 * @example
 * classifyDifficulty('12 + 8') // 'Easy'
 * classifyDifficulty('2x + 5 = 13') // 'Medium'
 * classifyDifficulty('x^2 - 5x + 6 = 0') // 'Hard'
 */
export function classifyDifficulty(question = '') {
  const text = formatMathExpression(question).toLowerCase();

  // Hard indicators: quadratics, powers >= 2, square roots, multiple variables, multi-step geometry
  if (
    /\^\s*[2-9]/.test(text) ||
    /\bsqrt\b|quadratic|pythagor|hypotenuse|system of|simultaneous|volume|surface area|circumference/.test(
      text
    ) ||
    (text.match(/[a-z]/g) && new Set(text.replace(/[^xyz]/g, '').split('')).size >= 2)
  ) {
    return 'Hard';
  }

  // Medium indicators: equations, fractions, parentheses, algebra simplification, area/perimeter
  if (
    text.includes('=') ||
    /\d+\s*\/\s*\d+/.test(text) ||
    /[()]/.test(text) ||
    /\b(simplify|expand|factor|area|perimeter|triangle|rectangle|circle)\b/.test(text) ||
    (text.match(/[+\-*/]/g) || []).length >= 2
  ) {
    return 'Medium';
  }

  return 'Easy';
}

/**
 * Resolve a problem's normalised status key ('solved' | 'pending' | 'incorrect').
 * Supports both `problem.status` and boolean `problem.completed`.
 *
 * @param {{ status?: string, completed?: boolean }} problem
 * @returns {'solved' | 'pending' | 'incorrect'}
 * @example
 * getProblemStatus({ status: 'incorrect' }) // 'incorrect'
 * getProblemStatus({ completed: true }) // 'solved'
 * getProblemStatus({}) // 'pending'
 */
export function getProblemStatus(problem = {}) {
  const rawStatus = String(problem?.status || '').toLowerCase().trim();
  if (rawStatus === PROBLEM_STATUSES.SOLVED || rawStatus === 'correct') {
    return PROBLEM_STATUSES.SOLVED;
  }
  if (rawStatus === PROBLEM_STATUSES.INCORRECT || rawStatus === 'wrong') {
    return PROBLEM_STATUSES.INCORRECT;
  }
  if (rawStatus === PROBLEM_STATUSES.PENDING) {
    return PROBLEM_STATUSES.PENDING;
  }
  return problem?.completed ? PROBLEM_STATUSES.SOLVED : PROBLEM_STATUSES.PENDING;
}

/**
 * Return visual badge metadata (label, colour, background, icon) for a problem or status.
 *
 * @param {string | { status?: string, completed?: boolean }} input
 * @returns {{ key: string, label: string, color: string, backgroundColor: string, icon: string }}
 * @example
 * getStatusMeta('solved').color // '#16A34A'
 * getStatusMeta('pending').color // '#EA580C'
 * getStatusMeta('incorrect').color // '#DC2626'
 */
export function getStatusMeta(input) {
  const status = typeof input === 'string' ? getProblemStatus({ status: input }) : getProblemStatus(input);
  return STATUS_META[status] || STATUS_META.pending;
}

/**
 * Group maths problems into SectionList sections by topic, hiding empty sections.
 *
 * @param {Array<Object>} problems List of problem objects.
 * @returns {Array<{ title: string, color: string, count: number, data: Array<Object> }>}
 * @example
 * const sections = groupProblemsByTopic([{ id: '1', topic: 'Algebra', question: '2x + 3x' }]);
 * // [{ title: 'Algebra', color: '#7C3AED', count: 1, data: [...] }]
 */
export function groupProblemsByTopic(problems = []) {
  if (!Array.isArray(problems) || problems.length === 0) return [];

  const grouped = new Map();
  for (const problem of problems) {
    if (!problem) continue;
    const topic = problem.topic || identifyTopic(problem.question || '');
    if (!grouped.has(topic)) {
      grouped.set(topic, []);
    }
    grouped.get(topic).push(problem);
  }

  const orderedTopics = [
    ...TOPICS.filter((t) => grouped.has(t)),
    ...Array.from(grouped.keys()).filter((t) => !TOPICS.includes(t)).sort(),
  ];

  return orderedTopics
    .map((topic) => {
      const items = grouped.get(topic) || [];
      return {
        title: topic,
        color: getTopicColor(topic),
        count: items.length,
        data: items,
      };
    })
    .filter((section) => section.data.length > 0);
}

/**
 * Filter a list of problems by topic, difficulty, and status.
 *
 * @param {Array<Object>} problems
 * @param {{ topic?: string, difficulty?: string, status?: string }} filters
 * @returns {Array<Object>}
 * @example
 * filterProblems(problems, { topic: 'Algebra', status: 'solved' })
 */
export function filterProblems(problems = [], filters = {}) {
  if (!Array.isArray(problems)) return [];
  const topicFilter = filters.topic && filters.topic !== 'All' ? filters.topic : null;
  const difficultyFilter =
    filters.difficulty && filters.difficulty !== 'All' ? filters.difficulty : null;
  const statusFilter = filters.status && filters.status !== 'All' ? filters.status : null;

  return problems.filter((problem) => {
    if (!problem) return false;
    if (topicFilter && problem.topic !== topicFilter) return false;
    if (difficultyFilter && problem.difficulty !== difficultyFilter) return false;
    if (statusFilter && getProblemStatus(problem) !== statusFilter) return false;
    return true;
  });
}

/**
 * Compute summary card metrics across a student's problem history.
 *
 * @param {Array<Object>} problems
 * @returns {{ total: number, solved: number, pending: number, incorrect: number, needsPractice: number, topicsCovered: number, progressRatio: number, progressText: string }}
 * @example
 * computeProblemSummary(sampleProblems).progressText // '3 of 6 problems solved'
 */
export function computeProblemSummary(problems = []) {
  const list = Array.isArray(problems) ? problems.filter(Boolean) : [];
  let solved = 0;
  let pending = 0;
  let incorrect = 0;
  const topics = new Set();

  for (const problem of list) {
    const status = getProblemStatus(problem);
    if (status === PROBLEM_STATUSES.SOLVED) solved += 1;
    else if (status === PROBLEM_STATUSES.INCORRECT) incorrect += 1;
    else pending += 1;
    if (problem.topic) topics.add(problem.topic);
  }

  const total = list.length;
  const needsPractice = incorrect + pending;
  const progressRatio = total > 0 ? solved / total : 0;
  const progressText =
    total === 0
      ? 'No problems solved yet'
      : `${solved} of ${total} problem${total === 1 ? '' : 's'} solved`;

  return {
    total,
    solved,
    pending,
    incorrect,
    needsPractice,
    topicsCovered: topics.size,
    progressRatio,
    progressText,
  };
}

/**
 * Analyse student performance per topic to build the WeaknessReport data.
 *
 * @param {Array<Object>} problems
 * @returns {{
 *   topics: Array<{ topic: string, color: string, total: number, solved: number, incorrect: number, pending: number, practiceCount: number, accuracy: number, strength: 'strong' | 'moderate' | 'weak' }>,
 *   strongTopics: Array<Object>,
 *   weakTopics: Array<Object>,
 *   recommendations: Array<{ topic: string, reason: string, priority: 'high' | 'medium' }>
 * }}
 * @example
 * const report = computeWeaknessReport(sampleProblems);
 */
export function computeWeaknessReport(problems = []) {
  const list = Array.isArray(problems) ? problems.filter(Boolean) : [];
  const buckets = new Map();

  for (const problem of list) {
    const topic = problem.topic || identifyTopic(problem.question || '');
    if (!buckets.has(topic)) {
      buckets.set(topic, {
        topic,
        color: getTopicColor(topic),
        total: 0,
        solved: 0,
        incorrect: 0,
        pending: 0,
        practiceCount: 0,
        practiceCorrect: 0,
      });
    }
    const bucket = buckets.get(topic);
    bucket.total += 1;
    const status = getProblemStatus(problem);
    if (status === PROBLEM_STATUSES.SOLVED) bucket.solved += 1;
    else if (status === PROBLEM_STATUSES.INCORRECT) bucket.incorrect += 1;
    else bucket.pending += 1;

    if (Array.isArray(problem.practiceAttempts)) {
      bucket.practiceCount += problem.practiceAttempts.length;
      bucket.practiceCorrect += problem.practiceAttempts.filter((a) => a && a.correct).length;
    }
  }

  const topics = Array.from(buckets.values()).map((bucket) => {
    const weightedTotal = bucket.solved + bucket.incorrect + bucket.practiceCount;
    const weightedCorrect = bucket.solved + bucket.practiceCorrect;
    const accuracy = weightedTotal > 0 ? Math.round((weightedCorrect / weightedTotal) * 100) : 0;

    let strength = 'moderate';
    if (bucket.incorrect === 0 && bucket.solved > 0 && accuracy >= 75) {
      strength = 'strong';
    } else if (bucket.incorrect > 0 || accuracy < 50) {
      strength = 'weak';
    }

    return {
      ...bucket,
      accuracy,
      strength,
    };
  });

  // Sort weakest first so students notice priority areas immediately
  topics.sort((a, b) => a.accuracy - b.accuracy || b.incorrect - a.incorrect);

  const strongTopics = topics.filter((t) => t.strength === 'strong');
  const weakTopics = topics.filter((t) => t.strength === 'weak');

  const recommendations = topics
    .filter((t) => t.strength !== 'strong')
    .map((t) => ({
      topic: t.topic,
      priority: t.strength === 'weak' ? 'high' : 'medium',
      reason:
        t.incorrect > 0
          ? `${t.incorrect} incorrect answer${t.incorrect === 1 ? '' : 's'} — review the steps and try similar problems.`
          : `${t.pending} pending problem${t.pending === 1 ? '' : 's'} — finish them to boost mastery.`,
    }));

  return {
    topics,
    strongTopics,
    weakTopics,
    recommendations,
  };
}

/**
 * Normalise a user's answer for comparison against a known correct answer.
 *
 * @param {string | number} value
 * @returns {string}
 * @example
 * normalizeAnswer('  x = 4 ') // '4'
 * normalizeAnswer('1 / 2') // '1/2'
 */
export function normalizeAnswer(value = '') {
  if (value === null || value === undefined) return '';
  let text = formatMathExpression(String(value)).toLowerCase().trim();
  // Strip trailing units like "cm^2", "cm", "units" for simple numeric checks
  text = text.replace(/\s*(cm\^2|cm|m\^2|m|sq\.?\s*units?|units?|degrees?|\u00b0)\s*$/i, '').trim();
  // Strip simple variable assignment prefix like "x = 4" -> "4"
  if (/^[a-z]\s*=\s*/i.test(text) && !text.includes(',')) {
    text = text.replace(/^[a-z]\s*=\s*/i, '').trim();
  }
  return text.replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ');
}

function tryParseNumericValue(str) {
  const cleaned = normalizeAnswer(str);
  if (!cleaned) return null;
  if (/^-?\d+\/-?\d+$/.test(cleaned)) {
    const [num, den] = cleaned.split('/').map(Number);
    if (den === 0) return null;
    return num / den;
  }
  if (/^-?\d+(\.\d+)?$/.test(cleaned)) {
    return Number(cleaned);
  }
  return null;
}

/**
 * Compare a student's submitted answer against the correct answer.
 * Supports exact string match, simplified `x = 4` vs `4`, and equivalent fractions/decimals.
 *
 * @param {string | number} userAnswer
 * @param {string | number} correctAnswer
 * @returns {boolean}
 * @example
 * answersMatch('x = 4', '4') // true
 * answersMatch('0.5', '1/2') // true
 * answersMatch('5', '4') // false
 */
export function answersMatch(userAnswer, correctAnswer) {
  const u = normalizeAnswer(userAnswer);
  const c = normalizeAnswer(correctAnswer);
  if (!u || !c) return false;
  if (u === c) return true;

  // Allow quadratic root lists in either order ("2, 3" vs "3, 2")
  if (u.includes(',') && c.includes(',')) {
    const sortRoots = (s) =>
      s
        .split(',')
        .map((part) => normalizeAnswer(part))
        .sort()
        .join(',');
    if (sortRoots(u) === sortRoots(c)) return true;
  }

  const uNum = tryParseNumericValue(u);
  const cNum = tryParseNumericValue(c);
  if (uNum !== null && cNum !== null) {
    return Math.abs(uNum - cNum) < 0.001;
  }
  return false;
}

/**
 * Pure helper controlling how hints, solution steps, and the final answer are displayed.
 * Encourages attempting before revealing the final answer.
 *
 * @param {Object} problem
 * @param {{ hintsRevealed?: number, answerRevealed?: boolean }} state
 * @returns {{
 *   steps: Array<{ number: number, title: string, formula: string, explanation: string }>,
 *   visibleHints: Array<string>,
 *   totalHints: number,
 *   hasMoreHints: boolean,
 *   canRevealAnswer: boolean,
 *   showAnswer: boolean,
 *   finalAnswer: string,
 *   encouragement: string
 * }}
 * @example
 * formatSolutionDisplay(problem, { hintsRevealed: 1, answerRevealed: false }).visibleHints.length // 1
 */
export function formatSolutionDisplay(problem = {}, state = {}) {
  const rawSteps = Array.isArray(problem?.solutionSteps) ? problem.solutionSteps : [];
  const hints = Array.isArray(problem?.hints) ? problem.hints : [];
  const hintsRevealed = Math.max(0, Math.min(Number(state.hintsRevealed) || 0, hints.length));
  const answerRevealed = Boolean(state.answerRevealed);

  const steps = rawSteps.map((step, index) => {
    if (typeof step === 'string') {
      return {
        number: index + 1,
        title: `Step ${index + 1}`,
        formula: '',
        explanation: step,
      };
    }
    return {
      number: index + 1,
      title: step.title || `Step ${index + 1}`,
      formula: step.formula || '',
      explanation: step.explanation || '',
    };
  });

  const visibleHints = hints.slice(0, hintsRevealed);
  const hasMoreHints = hintsRevealed < hints.length;

  let encouragement = 'Try solving it on your own first! Tap "Show Hint" if you get stuck.';
  if (answerRevealed) {
    encouragement = 'Great effort reviewing the solution. Try a similar problem to lock it in!';
  } else if (hintsRevealed > 0 && hasMoreHints) {
    encouragement = 'You are making progress! Give it another try or view the next hint.';
  } else if (hintsRevealed > 0 && !hasMoreHints) {
    encouragement = 'You have seen all hints — give your best answer or reveal the full solution.';
  }

  return {
    steps: answerRevealed ? steps : [],
    visibleHints,
    totalHints: hints.length,
    hasMoreHints,
    canRevealAnswer: !answerRevealed,
    showAnswer: answerRevealed,
    finalAnswer: answerRevealed ? String(problem?.finalAnswer ?? '') : '',
    encouragement,
  };
}
