import { loginSchema, registerSchema } from '../schemas';

const firstError = (
  result: {
    success: boolean;
    error?: { issues: { path: PropertyKey[]; message: string }[] };
  },
  field: string,
) => result.error?.issues.find(issue => issue.path[0] === field)?.message;

describe('loginSchema', () => {
  it('accepts valid credentials', () => {
    expect(
      loginSchema.safeParse({ username: 'emilys', password: 'emilyspass' })
        .success,
    ).toBe(true);
  });

  it('requires a username and password', () => {
    const result = loginSchema.safeParse({ username: '', password: '' });
    expect(result.success).toBe(false);
    expect(firstError(result, 'username')).toBe('Username is required');
    expect(firstError(result, 'password')).toBe('Password is required');
  });

  it('rejects short passwords and invalid username characters', () => {
    const result = loginSchema.safeParse({
      username: 'bad name!',
      password: '123',
    });
    expect(firstError(result, 'username')).toBe(
      'Use only letters, numbers, dots and underscores',
    );
    expect(firstError(result, 'password')).toBe(
      'Password must be at least 6 characters',
    );
  });

  it('trims whitespace around the username', () => {
    const result = loginSchema.safeParse({
      username: '  emilys  ',
      password: 'emilyspass',
    });
    expect(result.success && result.data.username).toBe('emilys');
  });
});

describe('registerSchema', () => {
  const valid = {
    firstName: 'Nimal',
    lastName: 'Perera',
    email: 'nimal@example.com',
    username: 'nimal_p',
    password: 'Travel2026',
    confirmPassword: 'Travel2026',
  };

  it('accepts a valid registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects an invalid email', () => {
    const result = registerSchema.safeParse({
      ...valid,
      email: 'not-an-email',
    });
    expect(firstError(result, 'email')).toBe('Enter a valid email address');
  });

  it('enforces password strength', () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: 'alllowercase',
      confirmPassword: 'alllowercase',
    });
    expect(firstError(result, 'password')).toBe(
      'Include at least one uppercase letter',
    );
  });

  it('reports mismatched passwords on the confirm field', () => {
    const result = registerSchema.safeParse({
      ...valid,
      confirmPassword: 'Different1',
    });
    expect(firstError(result, 'confirmPassword')).toBe(
      'Passwords do not match',
    );
  });
});
