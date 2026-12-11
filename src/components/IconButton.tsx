import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { TOUCH_TARGET } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { Icon, IconName } from './Icon';

interface IconButtonProps {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  color?: string;
  active?: boolean;
  activeColor?: string;
  filled?: boolean;
  testID?: string;
}

/** Square icon-only button that always meets the 48 dp touch target. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  color,
  active = false,
  activeColor,
  filled = false,
  testID,
}: IconButtonProps) {
  const { colors, radius } = useTheme();
  const tint = active ? activeColor ?? colors.accent : color ?? colors.text;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: active }}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          borderRadius: radius.pill,
          backgroundColor: filled || active ? colors.overlay : 'transparent',
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <Icon name={icon} size={22} color={tint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
