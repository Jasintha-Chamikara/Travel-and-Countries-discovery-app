import React, { useState } from 'react';
import { Image, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import { flagUrl } from '../utils/countryUtils';

interface FlagImageProps {
  code: string;
  emoji: string;
  width: number;
  resolution?: 160 | 320 | 640;
  style?: ViewStyle;
}

/** Flag PNG (3:2) with the flag emoji as a fallback if the image fails. */
export function FlagImage({
  code,
  emoji,
  width,
  resolution = 160,
  style,
}: FlagImageProps) {
  const { colors, radius } = useTheme();
  const [failed, setFailed] = useState(false);
  const height = Math.round((width * 2) / 3);
  const box = [
    styles.box,
    {
      width,
      height,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceMuted,
    },
    style,
  ];

  if (failed) {
    return (
      <View style={box}>
        <Text style={{ fontSize: height * 0.6 }}>{emoji}</Text>
      </View>
    );
  }

  return (
    <View style={box}>
      <Image
        accessibilityIgnoresInvertColors
        source={{ uri: flagUrl(code, resolution) }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
        onError={() => setFailed(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
