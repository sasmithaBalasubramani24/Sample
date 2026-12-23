/**
 * Step-by-step Maths Solver & Similar Problem Generator
 *
 * Uses a configured remote AI/maths solver endpoint (EXPO_PUBLIC_SOLVER_API_URL)
 * when set, and includes a deterministic local maths engine supporting:
 *   - Linear equations (ax + b = c, ax - b = c, ax = c, x/a + b = c, ax + b = cx + d)
 *   - Quadratic equations (ax^2 + bx + c = 0)
 *   - Fractions (addition, subtraction, multiplication, division with simplification)
 *   - Arithmetic expressions (BODMAS / PEMDAS with parentheses)
 *   - Algebra simplification (combining like x-terms and constants)
 *   - Geometry word problems (rectangle, square, triangle, circle area/perimeter)
 */
import { classifyDifficulty, formatMathExpression, identifyTopic } from '../utils/mathUtils';

const REQUEST_TIMEOUT_MS = 12000;

function getEnvVar(name) {
  if (typeof process !== 'undefined' && process.env && process.env[name]) {
    return String(process.env[name]).trim();
  }
  return '';
}

function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function formatNumber(n) {
  if (Number.isInteger(n)) return String(n);
  return String(Number(n.toFixed(4)));
}

function simplifyFraction(num, den) {
  if (den === 0) return null;
  if (num === 0) return { num: 0, den: 1, text: '0' };
  const sign = den < 0 ? -1 : 1;
  const n = num * sign;
  const d = Math.abs(den);
  const g = gcd(n, d);
  const sn = n / g;
  const sd = d / g;
  return {
    num: sn,
    den: sd,
    text: sd === 1 ? String(sn) : `${sn}/${sd}`,
  };
}

function safeEvalArithmetic(expr) {
  // Strictly whitelist safe arithmetic characters to prevent code injection
  const cleaned = expr.replace(/\s+/g, '');
  if (!/^[0-9+\-*/().]+$/.test(cleaned)) return null;
  if (/[+\-*/]{2,}/.test(cleaned.replace(/\(-/g, '(').replace(/\*-/g, '*').replace(/\/-/g, '/'))) {
    return null;
  }
  // Reject division by zero literals
  if (/\/0(?![.0-9])/.test(cleaned)) return null;

  // Shunting-yard parser (no eval / new Function)
  const tokens = cleaned.match(/\d+(?:\.\d+)?|[()+\-*/]/g);
  if (!tokens) return null;

  const values = [];
  const ops = [];
  const precedence = { '+': 1, '-': 1, '*': 2, '/': 2 };

  const applyOp = () => {
    const op = ops.pop();
    const b = values.pop();
    const a = values.pop();
    if (a === undefined || b === undefined) throw new Error('Invalid expression');
    if (op === '/' && b === 0) throw new Error('Division by zero is not allowed.');
    if (op === '+') values.push(a + b);
    else if (op === '-') values.push(a - b);
    else if (op === '*') values.push(a * b);
    else if (op === '/') values.push(a / b);
  };

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (/^\d/.test(token)) {
      values.push(Number(token));
    } else if (token === '-' && (i === 0 || '(*+-/'.includes(tokens[i - 1]))) {
      // Unary minus
      if (i + 1 < tokens.length && /^\d/.test(tokens[i + 1])) {
        values.push(-Number(tokens[i + 1]));
        i += 1;
      } else {
        values.push(0);
        ops.push('-');
      }
    } else if (token === '(') {
      ops.push(token);
    } else if (token === ')') {
      while (ops.length && ops[ops.length - 1] !== '(') applyOp();
      if (!ops.length) return null;
      ops.pop();
    } else if (precedence[token]) {
      while (
        ops.length &&
        ops[ops.length - 1] !== '(' &&
        precedence[ops[ops.length - 1]] >= precedence[token]
      ) {
        applyOp();
      }
      ops.push(token);
    } else {
      return null;
    }
  }
  while (ops.length) {
    if (ops[ops.length - 1] === '(') return null;
    applyOp();
  }
  if (values.length !== 1 || !Number.isFinite(values[0])) return null;
  return values[0];
}

function solveFractionExpression(expr) {
  const match = expr.replace(/\s+/g, '').match(/^(-?\d+)\/(-?\d+)([+\-*/])(-?\d+)\/(-?\d+)$/);
  if (!match) return null;

  const a = Number(match[1]);
  const b = Number(match[2]);
  const op = match[3];
  const c = Number(match[4]);
  const d = Number(match[5]);

  if (b === 0 || d === 0) {
    throw new Error('Fraction denominator cannot be zero.');
  }

  if (op === '+' || op === '-') {
    const commonDen = lcm(b, d);
    const num1 = a * (commonDen / b);
    const num2 = c * (commonDen / d);
    const resultNum = op === '+' ? num1 + num2 : num1 - num2;
    const simplified = simplifyFraction(resultNum, commonDen);
    return {
      topic: 'Fractions',
      difficulty: 'Medium',
      solutionSteps: [
        {
          title: 'Find a common denominator',
          formula: `LCM(${b}, ${d}) = ${commonDen}`,
          explanation: `Use the least common multiple of ${b} and ${d} so both fractions share the same denominator.`,
        },
        {
          title: 'Convert both fractions',
          formula: `${a}/${b} = ${num1}/${commonDen}, ${c}/${d} = ${num2}/${commonDen}`,
          explanation: 'Scale each numerator by the same factor used on its denominator.',
        },
        {
          title: op === '+' ? 'Add the numerators' : 'Subtract the numerators',
          formula: `${num1}/${commonDen} ${op} ${num2}/${commonDen} = ${resultNum}/${commonDen}`,
          explanation: `Combine the numerators while keeping ${commonDen} as the denominator.`,
        },
        ...(simplified.text !== `${resultNum}/${commonDen}`
          ? [
              {
                title: 'Simplify the fraction',
                formula: `${resultNum}/${commonDen} = ${simplified.text}`,
                explanation: 'Divide numerator and denominator by their greatest common divisor.',
              },
            ]
          : []),
      ],
      finalAnswer: simplified.text,
      hints: [
        `First find a common denominator for ${b} and ${d}.`,
        `Convert both fractions to denominator ${commonDen}.`,
        `${op === '+' ? 'Add' : 'Subtract'} the numerators and simplify the result if possible.`,
      ],
    };
  }

  if (op === '*') {
    const rawNum = a * c;
    const rawDen = b * d;
    const simplified = simplifyFraction(rawNum, rawDen);
    return {
      topic: 'Fractions',
      difficulty: 'Medium',
      solutionSteps: [
        {
          title: 'Multiply numerators and denominators',
          formula: `(${a} * ${c}) / (${b} * ${d}) = ${rawNum}/${rawDen}`,
          explanation: 'Multiply top with top and bottom with bottom.',
        },
        {
          title: 'Simplify to lowest terms',
          formula: `${rawNum}/${rawDen} = ${simplified.text}`,
          explanation: 'Reduce the fraction using the greatest common divisor.',
        },
      ],
      finalAnswer: simplified.text,
      hints: [
        'For multiplying fractions, you do not need a common denominator.',
        `Multiply ${a} * ${c} for the numerator and ${b} * ${d} for the denominator.`,
        'Simplify the final fraction to lowest terms.',
      ],
    };
  }

  if (op === '/') {
    if (c === 0) throw new Error('Cannot divide by zero.');
    const rawNum = a * d;
    const rawDen = b * c;
    const simplified = simplifyFraction(rawNum, rawDen);
    return {
      topic: 'Fractions',
      difficulty: 'Medium',
      solutionSteps: [
        {
          title: 'Flip the second fraction (reciprocal)',
          formula: `${a}/${b} * ${d}/${c}`,
          explanation: 'Dividing by a fraction is the same as multiplying by its reciprocal.',
        },
        {
          title: 'Multiply across',
          formula: `(${a} * ${d}) / (${b} * ${c}) = ${rawNum}/${rawDen}`,
          explanation: 'Multiply numerators together and denominators together.',
        },
        {
          title: 'Simplify the fraction',
          formula: `${rawNum}/${rawDen} = ${simplified.text}`,
          explanation: 'Divide numerator and denominator by their greatest common divisor.',
        },
      ],
      finalAnswer: simplified.text,
      hints: [
        'Use Keep-Change-Flip: keep the first fraction, change / to *, flip the second fraction.',
        `Rewrite as ${a}/${b} * ${d}/${c}.`,
        'Multiply across and simplify to lowest terms.',
      ],
    };
  }

  return null;
}

function solveQuadraticEquation(expr) {
  const compact = expr.replace(/\s+/g, '').toLowerCase();
  const match = compact.match(/^([+-]?\d*)x\^2([+-]\d*)x([+-]\d+)=0$/);
  if (!match) return null;

  const parseCoeff = (s) => {
    if (!s || s === '+') return 1;
    if (s === '-') return -1;
    return Number(s);
  };

  const a = parseCoeff(match[1]);
  const b = parseCoeff(match[2]);
  const c = Number(match[3]);
  if (a === 0) return null;

  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) {
    return {
      topic: 'Equations',
      difficulty: 'Hard',
      solutionSteps: [
        {
          title: 'Identify coefficients',
          formula: `a = ${a}, b = ${b}, c = ${c}`,
          explanation: 'Match against the standard quadratic form ax^2 + bx + c = 0.',
        },
        {
          title: 'Compute the discriminant',
          formula: `D = (${b})^2 - 4(${a})(${c}) = ${discriminant}`,
          explanation: 'Because D < 0, the equation has no real roots.',
        },
      ],
      finalAnswer: 'No real solutions',
      hints: [
        'Identify a, b, and c from ax^2 + bx + c = 0.',
        'Compute the discriminant D = b^2 - 4ac.',
        'Check whether D is positive, zero, or negative.',
      ],
    };
  }

  const sqrtD = Math.sqrt(discriminant);
  const r1 = (-b - sqrtD) / (2 * a);
  const r2 = (-b + sqrtD) / (2 * a);
  const roots =
    Math.abs(r1 - r2) < 1e-9
      ? [formatNumber(r1)]
      : [r1, r2].sort((p, q) => p - q).map(formatNumber);

  return {
    topic: 'Equations',
    difficulty: 'Hard',
    solutionSteps: [
      {
        title: 'Identify coefficients',
        formula: `a = ${a}, b = ${b}, c = ${c}`,
        explanation: 'Compare the equation with standard form ax^2 + bx + c = 0.',
      },
      {
        title: 'Find the discriminant',
        formula: `D = (${b})^2 - 4(${a})(${c}) = ${discriminant}`,
        explanation: 'The discriminant tells us how many real solutions exist.',
      },
      {
        title: 'Apply the quadratic formula',
        formula: `x = (${-b} ± sqrt(${discriminant})) / ${2 * a}`,
        explanation: `Since sqrt(${discriminant}) = ${formatNumber(sqrtD)}, compute both solutions.`,
      },
      {
        title: 'Write the final roots',
        formula: `x = ${roots.join(', ')}`,
        explanation: 'Substitute back into the original equation to verify each root gives 0.',
      },
    ],
    finalAnswer: roots.join(', '),
    hints: [
      `Write down the coefficients: a = ${a}, b = ${b}, c = ${c}.`,
      'Try factoring or use the quadratic formula x = (-b ± sqrt(b^2 - 4ac)) / 2a.',
      `First compute the discriminant: (${b})^2 - 4(${a})(${c}).`,
    ],
  };
}

function solveLinearEquation(expr) {
  const compact = expr.replace(/\s+/g, '').toLowerCase();
  if (!compact.includes('=') || !compact.includes('x') || compact.includes('^')) return null;

  const parts = compact.split('=');
  if (parts.length !== 2) return null;

  const parseLinearSide = (side) => {
    const terms = side.match(/[+-]?[^+-]+/g);
    if (!terms) return null;
    let coeff = 0;
    let constant = 0;
    for (const rawTerm of terms) {
      if (rawTerm.includes('x')) {
        const match = rawTerm.match(/^([+-]?\d*(?:\.\d+)?)x$/);
        if (!match) return null;
        const c = match[1];
        if (c === '' || c === '+') coeff += 1;
        else if (c === '-') coeff -= 1;
        else coeff += Number(c);
      } else if (/^[+-]?\d+(?:\.\d+)?$/.test(rawTerm)) {
        constant += Number(rawTerm);
      } else {
        return null;
      }
    }
    return { coeff, constant };
  };

  const left = parseLinearSide(parts[0]);
  const right = parseLinearSide(parts[1]);
  if (!left || !right) return null;

  const netCoeff = left.coeff - right.coeff;
  const netConst = right.constant - left.constant;

  if (netCoeff === 0) {
    return {
      topic: 'Equations',
      difficulty: 'Medium',
      solutionSteps: [
        {
          title: 'Move variable terms to one side',
          formula: `0x = ${formatNumber(netConst)}`,
          explanation: 'All x-terms cancel each other out.',
        },
      ],
      finalAnswer: netConst === 0 ? 'Infinite solutions' : 'No solution',
      hints: [
        'Collect the x-terms on the left side.',
        'Notice what happens to the coefficient of x.',
      ],
    };
  }

  const solution = netConst / netCoeff;
  const solutionStr = formatNumber(solution);
  const steps = [
    {
      title: 'Collect variable terms and constants',
      formula: `${formatNumber(netCoeff)}x = ${formatNumber(netConst)}`,
      explanation:
        left.constant !== 0 || right.coeff !== 0
          ? `Subtract ${formatNumber(right.coeff)}x from both sides and move ${formatNumber(left.constant)} to the right side.`
          : 'The variable term is already isolated.',
    },
    {
      title: 'Divide to isolate x',
      formula: `x = ${formatNumber(netConst)} / ${formatNumber(netCoeff)} = ${solutionStr}`,
      explanation: `Divide both sides by ${formatNumber(netCoeff)} to solve for x.`,
    },
  ];

  return {
    topic: 'Equations',
    difficulty: Math.abs(right.coeff) > 0 ? 'Hard' : 'Medium',
    solutionSteps: steps,
    finalAnswer: `x = ${solutionStr}`,
    hints: [
      'Your goal is to get all x-terms on one side and all plain numbers on the other.',
      left.constant !== 0
        ? `Start by moving ${left.constant > 0 ? `+${left.constant}` : left.constant} to the opposite side.`
        : `Divide both sides by ${formatNumber(netCoeff)}.`,
      `After simplifying, you should have ${formatNumber(netCoeff)}x = ${formatNumber(netConst)}.`,
    ],
  };
}

function solveAlgebraSimplification(expr) {
  const cleaned = expr.replace(/^(simplify|combine)\s+/i, '').trim();
  const compact = cleaned.replace(/\s+/g, '').toLowerCase();
  if (!compact.includes('x') || compact.includes('=') || compact.includes('^')) return null;

  const terms = compact.match(/[+-]?[^+-]+/g);
  if (!terms) return null;

  let xCoeff = 0;
  let constant = 0;
  const xTerms = [];
  const constTerms = [];

  for (const term of terms) {
    if (term.includes('x')) {
      const m = term.match(/^([+-]?\d*(?:\.\d+)?)x$/);
      if (!m) return null;
      const c = m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : Number(m[1]);
      xCoeff += c;
      xTerms.push(`${formatNumber(c)}x`);
    } else if (/^[+-]?\d+(?:\.\d+)?$/.test(term)) {
      const v = Number(term);
      constant += v;
      constTerms.push(formatNumber(v));
    } else {
      return null;
    }
  }

  const xPart =
    xCoeff === 0 ? '' : xCoeff === 1 ? 'x' : xCoeff === -1 ? '-x' : `${formatNumber(xCoeff)}x`;
  let result = '';
  if (xPart && constant > 0) result = `${xPart} + ${formatNumber(constant)}`;
  else if (xPart && constant < 0) result = `${xPart} - ${formatNumber(Math.abs(constant))}`;
  else if (xPart) result = xPart;
  else result = formatNumber(constant);

  return {
    topic: 'Algebra',
    difficulty: 'Easy',
    solutionSteps: [
      {
        title: 'Group like terms',
        formula: `(${xTerms.join(' + ').replace(/\+ -/g, '- ')}) ${
          constTerms.length ? `and constants (${constTerms.join(', ')})` : ''
        }`.trim(),
        explanation: 'Put all x-terms together and keep constant numbers separate.',
      },
      {
        title: 'Combine the coefficients',
        formula: result,
        explanation: `Adding the x-coefficients gives ${formatNumber(xCoeff)}x, and the constants sum to ${formatNumber(constant)}.`,
      },
    ],
    finalAnswer: result,
    hints: [
      'Spot which terms share the variable x and which are plain numbers.',
      'Add or subtract only the numbers in front of x.',
      'Never combine an x-term directly with a plain constant.',
    ],
  };
}

function solveGeometryProblem(expr) {
  const lower = expr.toLowerCase();
  const nums = (lower.match(/\d+(?:\.\d+)?/g) || []).map(Number);

  if (lower.includes('rectangle') && lower.includes('area') && nums.length >= 2) {
    const [l, w] = nums;
    const area = l * w;
    return {
      topic: 'Geometry',
      difficulty: 'Medium',
      solutionSteps: [
        {
          title: 'Recall the formula',
          formula: 'Area = length * width',
          explanation: 'A rectangle’s area is found by multiplying its length by its width.',
        },
        {
          title: 'Substitute the dimensions',
          formula: `Area = ${l} * ${w} = ${formatNumber(area)}`,
          explanation: 'Multiply the two given side lengths together.',
        },
      ],
      finalAnswer: `${formatNumber(area)} cm^2`,
      hints: [
        'Area measures the space inside a shape.',
        'Use Area = length * width for a rectangle.',
        `Multiply ${l} by ${w}.`,
      ],
    };
  }

  if (lower.includes('rectangle') && lower.includes('perimeter') && nums.length >= 2) {
    const [l, w] = nums;
    const p = 2 * (l + w);
    return {
      topic: 'Geometry',
      difficulty: 'Easy',
      solutionSteps: [
        {
          title: 'Recall the perimeter formula',
          formula: 'Perimeter = 2 * (length + width)',
          explanation: 'Add the length and width, then double it to cover all 4 sides.',
        },
        {
          title: 'Calculate the perimeter',
          formula: `Perimeter = 2 * (${l} + ${w}) = 2 * ${formatNumber(l + w)} = ${formatNumber(p)}`,
          explanation: 'Complete the addition inside parentheses first, then multiply by 2.',
        },
      ],
      finalAnswer: `${formatNumber(p)} cm`,
      hints: [
        'Perimeter is the total distance around all four sides.',
        'Add length + width first.',
        `Double ${formatNumber(l + w)} to get the perimeter.`,
      ],
    };
  }

  if (lower.includes('triangle') && lower.includes('area') && nums.length >= 2) {
    const [b, h] = nums;
    const area = 0.5 * b * h;
    return {
      topic: 'Geometry',
      difficulty: 'Medium',
      solutionSteps: [
        {
          title: 'Recall the triangle area formula',
          formula: 'Area = (1/2) * base * height',
          explanation: 'A triangle takes up half the area of a rectangle with the same base and height.',
        },
        {
          title: 'Substitute base and height',
          formula: `Area = 0.5 * ${b} * ${h} = ${formatNumber(area)}`,
          explanation: `Multiply ${b} and ${h}, then divide by 2.`,
        },
      ],
      finalAnswer: `${formatNumber(area)} cm^2`,
      hints: [
        'Use Area = (base * height) / 2.',
        `First multiply ${b} * ${h}.`,
        'Divide the product by 2.',
      ],
    };
  }

  if (lower.includes('square') && nums.length >= 1) {
    const [s] = nums;
    const isPerimeter = lower.includes('perimeter');
    const result = isPerimeter ? 4 * s : s * s;
    return {
      topic: 'Geometry',
      difficulty: 'Easy',
      solutionSteps: [
        {
          title: `Recall the square ${isPerimeter ? 'perimeter' : 'area'} formula`,
          formula: isPerimeter ? 'Perimeter = 4 * side' : 'Area = side * side',
          explanation: 'All four sides of a square are equal.',
        },
        {
          title: 'Calculate the result',
          formula: isPerimeter
            ? `Perimeter = 4 * ${s} = ${formatNumber(result)}`
            : `Area = ${s} * ${s} = ${formatNumber(result)}`,
          explanation: 'Substitute the given side length into the formula.',
        },
      ],
      finalAnswer: isPerimeter ? `${formatNumber(result)} cm` : `${formatNumber(result)} cm^2`,
      hints: [
        'All sides of a square have the same length.',
        isPerimeter ? 'Multiply the side by 4.' : 'Multiply the side by itself.',
      ],
    };
  }

  if (lower.includes('circle') && nums.length >= 1) {
    const [r] = nums;
    const isCircumference = lower.includes('circumference') || lower.includes('perimeter');
    const value = isCircumference ? 2 * Math.PI * r : Math.PI * r * r;
    return {
      topic: 'Geometry',
      difficulty: 'Hard',
      solutionSteps: [
        {
          title: `Recall the circle ${isCircumference ? 'circumference' : 'area'} formula`,
          formula: isCircumference ? 'C = 2 * pi * r' : 'A = pi * r^2',
          explanation: 'Use pi ≈ 3.1416 with the given radius.',
        },
        {
          title: 'Substitute the radius',
          formula: isCircumference
            ? `C = 2 * 3.1416 * ${r} ≈ ${formatNumber(Number(value.toFixed(2)))}`
            : `A = 3.1416 * ${r}^2 ≈ ${formatNumber(Number(value.toFixed(2)))}`,
          explanation: 'Round to two decimal places.',
        },
      ],
      finalAnswer: `${formatNumber(Number(value.toFixed(2)))} ${isCircumference ? 'cm' : 'cm^2'}`,
      hints: [
        'Use pi ≈ 3.1416.',
        isCircumference ? 'Formula: C = 2 * pi * r.' : 'Formula: A = pi * r^2.',
      ],
    };
  }

  return null;
}

function solveArithmeticExpression(expr) {
  const value = safeEvalArithmetic(expr);
  if (value === null) return null;
  const formatted = formatNumber(value);
  const hasOrderOps = /[*/()]/.test(expr) && /[+-]/.test(expr);

  return {
    topic: 'Arithmetic',
    difficulty: hasOrderOps ? 'Medium' : 'Easy',
    solutionSteps: [
      {
        title: hasOrderOps ? 'Apply BODMAS / order of operations' : 'Evaluate the expression',
        formula: expr,
        explanation: hasOrderOps
          ? 'Solve brackets first, then multiplication/division, then addition/subtraction.'
          : 'Work carefully through the arithmetic operation.',
      },
      {
        title: 'Compute the final result',
        formula: `${expr} = ${formatted}`,
        explanation: 'Double-check your arithmetic step to be confident.',
      },
    ],
    finalAnswer: formatted,
    hints: [
      hasOrderOps
        ? 'Remember BODMAS: handle brackets, multiplication, and division before addition or subtraction.'
        : 'Break the numbers into easier tens and ones if helpful.',
      'Write out each intermediate number cleanly.',
      'Double-check by reversing the operation.',
    ],
  };
}

/**
 * Solve a maths problem step-by-step using a remote API (if configured) or the
 * local deterministic solver engine.
 *
 * @param {string} rawQuestion
 * @param {{ fetchImpl?: Function, apiUrl?: string, apiKey?: string, timeoutMs?: number }} options
 * @returns {Promise<{ question: string, topic: string, difficulty: string, solutionSteps: Array<Object>, finalAnswer: string, hints: Array<string>, source: 'api' | 'local' }>}
 */
export async function solveMathProblem(rawQuestion, options = {}) {
  const question = formatMathExpression(rawQuestion);
  if (!question || question.length < 3) {
    throw new Error('Please provide a valid maths problem to solve.');
  }

  const apiUrl =
    options.apiUrl !== undefined ? options.apiUrl : getEnvVar('EXPO_PUBLIC_SOLVER_API_URL');
  const apiKey =
    options.apiKey !== undefined ? options.apiKey : getEnvVar('EXPO_PUBLIC_SOLVER_API_KEY');
  const fetchFn = options.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  const timeoutMs = options.timeoutMs || REQUEST_TIMEOUT_MS;

  if (apiUrl && fetchFn) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const response = await fetchFn(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({ question }),
        signal: controller ? controller.signal : undefined,
      });

      if (!response.ok) {
        throw new Error(`Solver service returned status ${response.status}. Please retry shortly.`);
      }

      const data = await response.json();
      if (!data.finalAnswer && !Array.isArray(data.solutionSteps)) {
        throw new Error('Solver returned an incomplete response. Please try again.');
      }

      return {
        question,
        topic: data.topic || identifyTopic(question),
        difficulty: data.difficulty || classifyDifficulty(question),
        solutionSteps: Array.isArray(data.solutionSteps) ? data.solutionSteps : [],
        finalAnswer: String(data.finalAnswer ?? ''),
        hints: Array.isArray(data.hints) ? data.hints : [],
        source: 'api',
      };
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error('Solving timed out. Please check your connection and try again.');
      }
      throw new Error(err?.message || 'Unable to generate a solution right now.');
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  const localResult =
    solveGeometryProblem(question) ||
    solveFractionExpression(question) ||
    solveQuadraticEquation(question) ||
    solveLinearEquation(question) ||
    solveAlgebraSimplification(question) ||
    solveArithmeticExpression(question);

  if (localResult) {
    return {
      question,
      ...localResult,
      source: 'local',
    };
  }

  // Graceful structured fallback for free-form word problems not matched by local rules
  const topic = identifyTopic(question);
  const difficulty = classifyDifficulty(question);
  return {
    question,
    topic,
    difficulty,
    solutionSteps: [
      {
        title: 'Understand what is being asked',
        formula: question,
        explanation: `Read carefully and identify the known values and the target quantity for this ${topic.toLowerCase()} problem.`,
      },
      {
        title: 'Simplify or set up an equation',
        formula: 'Known values -> Formula / Equation',
        explanation:
          'Write down the relevant rule or rewrite the expression using clean ASCII operators like +, -, *, /, ^.',
      },
      {
        title: 'Configure an AI solver key for open-ended word problems',
        formula: 'EXPO_PUBLIC_SOLVER_API_URL',
        explanation:
          'Our built-in offline solver handles exact arithmetic, fractions, algebra, linear/quadratic equations, and common geometry shapes automatically.',
      },
    ],
    finalAnswer: 'Review steps',
    hints: [
      'Highlight every number and keyword in the question.',
      'Try rewriting the expression in standard notation (for example: 2x + 6 = 14 or 3/4 + 1/2).',
      'Check if an area, perimeter, fraction, or equation formula applies.',
    ],
    source: 'local',
  };
}

const PRACTICE_BANK = {
  Equations: {
    Easy: [
      { question: 'x + 7 = 15', answer: '8', explanation: 'Subtract 7 from both sides: x = 15 - 7 = 8.' },
      { question: 'x - 5 = 9', answer: '14', explanation: 'Add 5 to both sides: x = 9 + 5 = 14.' },
      { question: '4x = 28', answer: '7', explanation: 'Divide both sides by 4: x = 28 / 4 = 7.' },
    ],
    Medium: [
      { question: '3x + 4 = 19', answer: '5', explanation: 'Subtract 4 to get 3x = 15, then divide by 3: x = 5.' },
      { question: '2x - 7 = 11', answer: '9', explanation: 'Add 7 to get 2x = 18, then divide by 2: x = 9.' },
      { question: '5x + 3 = 23', answer: '4', explanation: 'Subtract 3 to get 5x = 20, then divide by 5: x = 4.' },
    ],
    Hard: [
      { question: 'x^2 - 7x + 12 = 0', answer: '3, 4', explanation: 'Factor into (x - 3)(x - 4) = 0, giving x = 3 or x = 4.' },
      { question: 'x^2 - 6x + 8 = 0', answer: '2, 4', explanation: 'Factor into (x - 2)(x - 4) = 0, giving x = 2 or x = 4.' },
      { question: '3x + 5 = x + 13', answer: '4', explanation: 'Subtract x: 2x + 5 = 13 -> 2x = 8 -> x = 4.' },
    ],
  },
  Algebra: {
    Easy: [
      { question: 'Simplify 4x + 2x + 7', answer: '6x + 7', explanation: 'Combine 4x + 2x = 6x and keep +7.' },
      { question: 'Simplify 7x - 3x + 5', answer: '4x + 5', explanation: 'Subtract coefficients: (7 - 3)x = 4x, plus 5.' },
      { question: 'Simplify 2x + 6x - 4', answer: '8x - 4', explanation: 'Add 2x + 6x = 8x and keep -4.' },
    ],
    Medium: [
      { question: 'Simplify 5x - 2 + 3x + 9', answer: '8x + 7', explanation: 'Combine x-terms (5+3)x = 8x and constants (-2+9) = 7.' },
      { question: 'Simplify 9x + 4 - 4x - 1', answer: '5x + 3', explanation: 'Combine (9-4)x = 5x and (4-1) = 3.' },
      { question: 'Simplify 6x - 8 + 2x + 3', answer: '8x - 5', explanation: 'Combine (6+2)x = 8x and (-8+3) = -5.' },
    ],
    Hard: [
      { question: 'Simplify 10x - 3 - 4x + 12 - x', answer: '5x + 9', explanation: 'Combine (10 - 4 - 1)x = 5x and (-3 + 12) = 9.' },
      { question: 'Simplify 8x + 7 - 5x - 11 + 2x', answer: '5x - 4', explanation: 'Combine (8 - 5 + 2)x = 5x and (7 - 11) = -4.' },
      { question: 'Simplify 3x - 9 + 7x + 4 - 2x', answer: '8x - 5', explanation: 'Combine (3 + 7 - 2)x = 8x and (-9 + 4) = -5.' },
    ],
  },
  Fractions: {
    Easy: [
      { question: '1/4 + 2/4', answer: '3/4', explanation: 'Same denominator: (1 + 2)/4 = 3/4.' },
      { question: '5/6 - 2/6', answer: '1/2', explanation: '(5 - 2)/6 = 3/6, which simplifies to 1/2.' },
      { question: '1/3 + 1/3', answer: '2/3', explanation: 'Same denominator: (1 + 1)/3 = 2/3.' },
    ],
    Medium: [
      { question: '1/3 + 1/6', answer: '1/2', explanation: 'Rewrite 1/3 as 2/6. Then 2/6 + 1/6 = 3/6 = 1/2.' },
      { question: '3/4 - 1/2', answer: '1/4', explanation: 'Rewrite 1/2 as 2/4. Then 3/4 - 2/4 = 1/4.' },
      { question: '2/3 * 3/4', answer: '1/2', explanation: '(2 * 3) / (3 * 4) = 6/12 = 1/2.' },
    ],
    Hard: [
      { question: '3/5 + 1/4', answer: '17/20', explanation: 'Common denominator 20: 12/20 + 5/20 = 17/20.' },
      { question: '2/3 / 4/9', answer: '3/2', explanation: 'Multiply by reciprocal: 2/3 * 9/4 = 18/12 = 3/2.' },
      { question: '5/6 - 1/4', answer: '7/12', explanation: 'Common denominator 12: 10/12 - 3/12 = 7/12.' },
    ],
  },
  Geometry: {
    Easy: [
      { question: 'Find the area of a square with side 6 cm', answer: '36 cm^2', explanation: 'Area = 6 * 6 = 36 cm^2.' },
      { question: 'Find the perimeter of a square with side 7 cm', answer: '28 cm', explanation: 'Perimeter = 4 * 7 = 28 cm.' },
      { question: 'Find the perimeter of a rectangle with length 9 cm and width 4 cm', answer: '26 cm', explanation: 'Perimeter = 2 * (9 + 4) = 26 cm.' },
    ],
    Medium: [
      { question: 'Find the area of a rectangle with length 9 cm and width 4 cm', answer: '36 cm^2', explanation: 'Area = 9 * 4 = 36 cm^2.' },
      { question: 'Find the area of a triangle with base 10 cm and height 6 cm', answer: '30 cm^2', explanation: 'Area = 0.5 * 10 * 6 = 30 cm^2.' },
      { question: 'Find the area of a rectangle with length 12 cm and width 5 cm', answer: '60 cm^2', explanation: 'Area = 12 * 5 = 60 cm^2.' },
    ],
    Hard: [
      { question: 'Find the area of a circle with radius 3 cm', answer: '28.27 cm^2', explanation: 'Area = pi * 3^2 = 9 * 3.1416 ≈ 28.27 cm^2.' },
      { question: 'Find the circumference of a circle with radius 5 cm', answer: '31.42 cm', explanation: 'C = 2 * pi * 5 = 10 * 3.1416 ≈ 31.42 cm.' },
      { question: 'Find the area of a triangle with base 14 cm and height 9 cm', answer: '63 cm^2', explanation: 'Area = 0.5 * 14 * 9 = 63 cm^2.' },
    ],
  },
  Arithmetic: {
    Easy: [
      { question: '18 + 27', answer: '45', explanation: '18 + 20 = 38, and 38 + 7 = 45.' },
      { question: '64 - 19', answer: '45', explanation: '64 - 20 = 44, then add 1 back to get 45.' },
      { question: '9 * 8', answer: '72', explanation: 'Nine groups of 8 equal 72.' },
    ],
    Medium: [
      { question: '15 + 4 * 3', answer: '27', explanation: 'Multiply first: 4 * 3 = 12, then 15 + 12 = 27.' },
      { question: '40 - 6 * 5', answer: '10', explanation: 'Multiply first: 6 * 5 = 30, then 40 - 30 = 10.' },
      { question: '(8 + 4) * 3', answer: '36', explanation: 'Solve brackets first: 8 + 4 = 12, then 12 * 3 = 36.' },
    ],
    Hard: [
      { question: '(18 - 6) / 3 + 7 * 2', answer: '18', explanation: '12 / 3 = 4 and 7 * 2 = 14, then 4 + 14 = 18.' },
      { question: '50 - (4 + 3) * 6', answer: '8', explanation: '4 + 3 = 7, then 7 * 6 = 42, and 50 - 42 = 8.' },
      { question: '36 / (2 + 4) + 15', answer: '21', explanation: '2 + 4 = 6, 36 / 6 = 6, then 6 + 15 = 21.' },
    ],
  },
};

/**
 * Generate similar practice problems matching a problem's topic and difficulty.
 *
 * @param {{ question?: string, topic?: string, difficulty?: string }} problem
 * @param {number} count
 * @returns {Array<{ id: string, question: string, topic: string, difficulty: string, answer: string, explanation: string }>}
 */
export function generateSimilarProblems(problem = {}, count = 3) {
  const topic = problem.topic || identifyTopic(problem.question || '');
  const difficulty = problem.difficulty || classifyDifficulty(problem.question || '');
  const topicBank = PRACTICE_BANK[topic] || PRACTICE_BANK.Arithmetic;
  const pool = topicBank[difficulty] || topicBank.Medium || topicBank.Easy;

  const currentNorm = formatMathExpression(problem.question || '').toLowerCase();
  const filtered = pool.filter(
    (item) => formatMathExpression(item.question).toLowerCase() !== currentNorm
  );
  const source = filtered.length >= count ? filtered : pool;

  return source.slice(0, count).map((item, idx) => ({
    id: `practice-${topic.toLowerCase()}-${difficulty.toLowerCase()}-${idx + 1}`,
    question: item.question,
    topic,
    difficulty,
    answer: item.answer,
    explanation: item.explanation,
  }));
}
