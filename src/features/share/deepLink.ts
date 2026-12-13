/**
 * Deep link contract for the Share & deep link twist.
 *
 *   passport://country/<ISO alpha-2 code>   e.g. passport://country/LK
 *
 * The same path pattern is registered in navigation/linking.ts, so React
 * Navigation opens CountryDetails with { code } when the app receives it.
 */
export const APP_SCHEME = 'passport';
export const LINK_PREFIX = `${APP_SCHEME}://`;
export const COUNTRY_PATH = 'country';

const COUNTRY_CODE = /^[A-Za-z]{2}$/;

export const isValidCountryCode = (code: string): boolean =>
  COUNTRY_CODE.test(code);

export const normaliseCountryCode = (code: string): string =>
  code.trim().toUpperCase();

export function buildCountryPath(code: string): string {
  const normalised = normaliseCountryCode(code);
  if (!isValidCountryCode(normalised)) {
    throw new Error(`Invalid country code: ${code}`);
  }
  return `${COUNTRY_PATH}/${normalised}`;
}

export function buildCountryLink(code: string): string {
  return `${LINK_PREFIX}${buildCountryPath(code)}`;
}

/** Returns the country code from a passport:// link, or null if it is not one. */
export function parseCountryLink(url: string): string | null {
  const match = new RegExp(
    `^${APP_SCHEME}://${COUNTRY_PATH}/([^/?#]+)/?(?:[?#].*)?$`,
    'i',
  ).exec(url.trim());
  if (!match) {
    return null;
  }
  const code = normaliseCountryCode(decodeURIComponent(match[1]));
  return isValidCountryCode(code) ? code : null;
}

export function buildShareMessage(country: {
  name: string;
  emoji: string;
  code: string;
}, url = buildCountryLink(country.code)): string {
  return `${country.emoji} Check out ${
    country.name
  } on Passport!\n${url}`;
}
