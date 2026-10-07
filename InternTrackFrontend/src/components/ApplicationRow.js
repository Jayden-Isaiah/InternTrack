import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, STATUS } from '../theme';
import { formatDate } from '../utils/date';

export default function ApplicationRow({ item, onPress }) {
  const status = STATUS[item.status] ?? { label: item.status, color: colors.muted };

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.companyName}, ${item.position}, ${status.label}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.rail, { backgroundColor: status.color }]} />
      <View style={styles.main}>
        <Text style={styles.company} numberOfLines={1}>
          {item.companyName}
        </Text>
        <Text style={styles.position} numberOfLines={1}>
          {item.position}
        </Text>
      </View>
      <View style={styles.side}>
        <Text style={[styles.status, { color: status.color }]}>{status.label}</Text>
        <Text style={styles.date}>{formatDate(item.appliedDate)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.hairline,
  },
  pressed: { backgroundColor: '#E3E8EC' },
  rail: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  main: { flex: 1, gap: 2 },
  company: { fontSize: 17, fontWeight: '700', color: colors.ink, letterSpacing: -0.2 },
  position: { fontSize: 15, color: colors.muted },
  side: { alignItems: 'flex-end', gap: 2 },
  status: { fontSize: 14, fontWeight: '700' },
  date: { fontSize: 13, color: colors.muted, fontVariant: ['tabular-nums'] },
});
