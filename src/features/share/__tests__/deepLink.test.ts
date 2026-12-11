import {
  buildCountryLink,
  buildShareMessage,
  isValidCountryCode,
  parseCountryLink,
} from '../deepLink';

describe('deep links', () => {
  it('builds a normalised passport:// link', () => {
    expect(buildCountryLink('lk')).toBe('passport://country/LK');
    expect(buildCountryLink(' jp ')).toBe('passport://country/JP');
  });

  it('refuses to build a link for an invalid code', () => {
    expect(() => buildCountryLink('LKA')).toThrow('Invalid country code');
    expect(() => buildCountryLink('')).toThrow();
  });

  it('round-trips build -> parse', () => {
    expect(parseCountryLink(buildCountryLink('fr'))).toBe('FR');
  });

  it('parses links case-insensitively and ignores query strings and trailing slashes', () => {
    expect(parseCountryLink('PASSPORT://country/lk')).toBe('LK');
    expect(parseCountryLink('passport://country/LK/')).toBe('LK');
    expect(parseCountryLink('passport://country/LK?utm=share')).toBe('LK');
  });

  it('rejects other schemes, paths and malformed codes', () => {
    expect(parseCountryLink('https://country/LK')).toBeNull();
    expect(parseCountryLink('passport://city/LK')).toBeNull();
    expect(parseCountryLink('passport://country/LKA')).toBeNull();
    expect(parseCountryLink('passport://country/')).toBeNull();
  });

  it('validates ISO alpha-2 codes', () => {
    expect(isValidCountryCode('LK')).toBe(true);
    expect(isValidCountryCode('L1')).toBe(false);
  });

  it('puts the deep link in the share message', () => {
    const message = buildShareMessage({
      code: 'LK',
      name: 'Sri Lanka',
      emoji: '🇱🇰',
    });
    expect(message).toContain('Sri Lanka');
    expect(message).toContain('passport://country/LK');
  });
});
