import React from 'react';
import { Feather } from '@react-native-vector-icons/feather/static';

export type IconName = React.ComponentProps<typeof Feather>['name'];

interface IconProps {
  name: IconName;
  size?: number;
  color: string;
}

/** The only icon component in the app: every icon is a Feather icon. */
export function Icon({ name, size = 20, color }: IconProps) {
  return <Feather name={name} size={size} color={color} />;
}
