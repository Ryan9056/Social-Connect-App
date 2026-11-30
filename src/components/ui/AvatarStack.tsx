import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Brand } from '@/constants/brand';

export type StackMember = { name: string; color?: string };

/** Overlapping avatars. `placeholders` adds dashed "?" circles for people not matched yet. */
export function AvatarStack({
  members = [],
  placeholders = 0,
  size = 38,
}: {
  members?: readonly StackMember[];
  placeholders?: number;
  size?: number;
}) {
  const ring = { borderWidth: 2, borderColor: Brand.black, borderRadius: size / 2 };
  return (
    <View style={styles.row}>
      {members.map((m, i) => (
        <View key={m.name} style={[ring, i > 0 && { marginLeft: -size * 0.25 }]}>
          <Avatar name={m.name} size={size} color={m.color} />
        </View>
      ))}
      {Array.from({ length: placeholders }).map((_, i) => (
        <View
          key={`ph-${i}`}
          style={[
            styles.placeholder,
            { width: size, height: size, borderRadius: size / 2 },
            (members.length > 0 || i > 0) && { marginLeft: 6 },
          ]}>
          <AppText variant="label" color="rgba(255,255,255,0.6)">?</AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.45)',
  },
});