import {
  validateConfirmPassword,
  validateEmail,
  validateLoginForm,
  validateMathQuestion,
  validateName,
  validatePassword,
  validateRegisterForm,
} from '../src/utils/validation';

describe('validation helpers', () => {
  test('validateName requires non-empty name with at least 2 characters', () => {
    expect(validateName('')).toBeTruthy();
    expect(validateName('A')).toBeTruthy();
    expect(validateName('Aarav')).toBe('');
  });

  test('validateEmail accepts valid emails and rejects invalid ones', () => {
    expect(validateEmail('')).toBeTruthy();
    expect(validateEmail('not-an-email')).toBeTruthy();
    expect(validateEmail('student@domain')).toBeTruthy();
    expect(validateEmail('student@school.edu')).toBe('');
  });

  test('validatePassword enforces minimum 6 characters', () => {
    expect(validatePassword('')).toBeTruthy();
    expect(validatePassword('12345')).toBeTruthy();
    expect(validatePassword('123456')).toBe('');
  });

  test('validateConfirmPassword checks equality', () => {
    expect(validateConfirmPassword('abcdef', '')).toBeTruthy();
    expect(validateConfirmPassword('abcdef', 'abcdeg')).toBeTruthy();
    expect(validateConfirmPassword('abcdef', 'abcdef')).toBe('');
  });

  test('validateLoginForm and validateRegisterForm return expected isValid flags', () => {
    expect(validateLoginForm({ email: 'bad', password: '12' }).isValid).toBe(false);
    expect(validateLoginForm({ email: 'kid@math.org', password: 'secret' }).isValid).toBe(true);

    expect(
      validateRegisterForm({
        name: 'Maya',
        email: 'maya@math.org',
        password: 'password1',
        confirmPassword: 'password2',
      }).isValid
    ).toBe(false);

    expect(
      validateRegisterForm({
        name: 'Maya',
        email: 'maya@math.org',
        password: 'password1',
        confirmPassword: 'password1',
      }).isValid
    ).toBe(true);
  });

  test('validateMathQuestion catches empty or symbol-only input', () => {
    expect(validateMathQuestion('')).toBeTruthy();
    expect(validateMathQuestion('++')).toBeTruthy();
    expect(validateMathQuestion('2x + 6 = 14')).toBe('');
  });
});
