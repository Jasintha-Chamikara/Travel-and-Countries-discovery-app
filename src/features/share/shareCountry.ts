import { Platform, Share } from 'react-native';
import * as Linking from 'expo-linking';
import { buildCountryPath, buildShareMessage } from './deepLink';

export type ShareOutcome = 'shared' | 'dismissed';

/** Opens the native share sheet with a deep link to the country. */
export async function shareCountry(country: {
  code: string;
  name: string;
  emoji: string;
}): Promise<ShareOutcome> {
  const url = Linking.createURL(buildCountryPath(country.code));
  const message = buildShareMessage(country, url);
  const result = await Share.share(
    // iOS shows `url` as a separate attachment, so the message omits nothing important.
    Platform.OS === 'ios' ? { message, url } : { message, title: country.name },
    {
      dialogTitle: `Share ${country.name}`,
      subject: `${country.name} on Passport`,
    },
  );
  return result.action === Share.dismissedAction ? 'dismissed' : 'shared';
}
