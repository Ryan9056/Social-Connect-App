import { Pressable } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/brand';

export type TextLinkProps = {
  /** Plain text before the link, e.g. "Already have an account?" */
  prefix?: string;
  label: string;
  onPress: () => void;
};

/** Centered "prefix + red link" line used under auth forms. */
export function TextLink({ prefix, label, onPress }: TextLinkProps) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={8}>
      <AppText variant="label" align="center" color={Brand.textMuted}>
        {prefix ? `${prefix} ` : ''}
        <AppText variant="label" color={Brand.red}>
          {label}
        </AppText>
      </AppText>
    </Pressable>
  );
}