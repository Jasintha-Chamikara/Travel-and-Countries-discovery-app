import { getErrorMessage } from '../errors';

describe('getErrorMessage', () => {
  it('explains network failures', () => {
    expect(
      getErrorMessage({ status: 'FETCH_ERROR', error: 'TypeError' }),
    ).toMatch(/No internet/);
  });

  it('uses the server message when there is one', () => {
    expect(
      getErrorMessage({
        status: 400,
        data: { message: 'Invalid credentials' },
      }),
    ).toBe('Invalid credentials');
  });

  it('uses GraphQL errors surfaced as CUSTOM_ERROR', () => {
    expect(
      getErrorMessage({ status: 'CUSTOM_ERROR', error: 'Bad query' }),
    ).toBe('Bad query');
  });

  it('falls back to a generic or custom message', () => {
    expect(getErrorMessage(undefined)).toMatch(/Something went wrong/);
    expect(getErrorMessage({ status: 500, data: null }, 'Custom')).toBe(
      'Custom',
    );
  });
});
