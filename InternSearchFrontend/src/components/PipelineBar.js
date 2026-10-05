import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, STATUS, STATUS_ORDER } from '../theme';

// Une barre segmentée dont chaque tranche est proportionnelle au nombre de
// candidatures dans ce statut, suivie d'onglets qui servent de filtre.
export default function PipelineBar({ counts, total, selected, onSelect }) {
  const segments = STATUS_ORDER.filter((key) => counts[key] > 0);

  return (
    <View style={styles.wrap}>
      <View
        style={styles.track}
        accessible
        accessibilityLabel={
          total === 0
            ? 'Aucune candidature'
            : STATUS_ORDER.map((key) => `${counts[key]} ${STATUS[key].label.toLowerCase()}`).join(', ')
        }
      >
        {segments.map((key, index) => (
          <View
            key={key}
            style={{ flex: counts[key], backgroundColor: STATUS[key].color, marginLeft: index === 0 ? 0 : 2 }}
          />
        ))}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
        <Tab label="Toutes" count={total} active={selected === null} onPress={() => onSelect(null)} />
        {STATUS_ORDER.map((key) => (
          <Tab
            key={key}
            label={STATUS[key].label}
            count={counts[key]}
            color={STATUS[key].color}
            active={selected === key}
            onPress={() => onSelect(selected === key ? null : key)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function Tab({ label, count, color, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel={`${label}, ${count}`}
      accessibilityState={{ selected: active }}
      style={[styles.tab, active && styles.tabActive]}
    >
      {color ? <View style={[styles.dot, { backgroundColor: color }]} /> : null}
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
      <Text style={[styles.tabCount, active && styles.tabLabelActive]}>{count}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14, paddingBottom: 4 },
  track: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    flexDirection: 'row',
    backgroundColor: colors.hairline,
  },
  tabs: { gap: 20, paddingRight: 8 },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: colors.ink },
  dot: { width: 8, height: 8, borderRadius: 4 },
  tabLabel: { fontSize: 15, fontWeight: '600', color: colors.muted },
  tabLabelActive: { color: colors.ink },
  tabCount: { fontSize: 15, color: colors.muted, fontVariant: ['tabular-nums'] },
});
