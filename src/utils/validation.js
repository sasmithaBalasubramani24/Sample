/**
 * Authentication and input validation helpers for MathLens.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Validate a student's name (required, minimum 2 characters).
 * @param {string} name
 * @returns {string} Error message, or empty string when valid.
 */
export function validateName(name = '') {
  const trimmed = String(name).trim();
  if (!trimmed) return 'Name is required.';
  if (trimmed.length < 2) return 'Name must be at least 2 characters.';
  return '';
}

/**
 * Validate an email address format.
 * @param {string} email
 * @returns {string} Error message, or empty string when valid.
 */
export function validateEmail(email = '') {
  const trimmed = String(email).trim();
  if (!trimmed) return 'Email is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
  return '';
}

/**
 * Validate a password (minimum 6 characters).
 * @param {string} password
 * @returns {string} Error message, or empty string when valid.
 */
export function validatePassword(password = '') {
  const value = String(password);
  if (!value) return 'Password is required.';
  if (value.length < 6) return 'Password must be at least 6 characters.';
  return '';
}

/**
 * Validate that confirmation password matches password.
 * @param {string} password
 * @param {string} confirmPassword
 * @returns {string} Error message, or empty string when valid.
 */
export function validateConfirmPassword(password = '', confirmPassword = '') {
  const confirmValue = String(confirmPassword);
  if (!confirmValue) return 'Please confirm your password.';
  if (String(password) !== confirmValue) return 'Passwords do not match.';
  return '';
}

/**
 * Validate the Login form.
 * @param {{ email?: string, password?: string }} values
 * @returns {{ errors: { email: string, password: string }, isValid: boolean }}
 */
export function validateLoginForm(values = {}) {
  const errors = {
    email: validateEmail(values.email),
    password: validatePassword(values.password),
  };
  return {
    errors,
    isValid: !errors.email && !errors.password,
  };
}

/**
 * Validate the Register form.
 * @param {{ name?: string, email?: string, password?: string, confirmPassword?: string }} values
 * @returns {{ errors: { name: string, email: string, password: string, confirmPassword: string }, isValid: boolean }}
 */
export function validateRegisterForm(values = {}) {
  const errors = {
    name: validateName(values.name),
    email: validateEmail(values.email),
    password: validatePassword(values.password),
    confirmPassword: validateConfirmPassword(values.password, values.confirmPassword),
  };
  return {
    errors,
    isValid: !errors.name && !errors.email && !errors.password && !errors.confirmPassword,
  };
}

/**
 * Validate an editable maths expression before submitting to the solver.
 * @param {string} expression
 * @returns {string} Error message, or empty string when valid.
 */
export function validateMathQuestion(expression = '') {
  const trimmed = String(expression).trim();
  if (!trimmed) return 'Please enter or recognise a maths problem first.';
  if (trimmed.length < 3) return 'The maths problem looks too short to solve.';
  if (!/[0-9a-zA-Z]/.test(trimmed)) return 'Enter a valid mathematical expression or question.';
  return '';
}
