import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, STATUS, STATUS_ORDER } from '../theme';

// Sélecteur de statut : une seule valeur à la fois.
export default function StatusChips({ value, onChange, disabled = false }) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {STATUS_ORDER.map((key) => {
        const { label, color } = STATUS[key];
        const selected = value === key;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityLabel={label}
            accessibilityState={{ selected, disabled }}
            style={[
              styles.chip,
              selected ? { backgroundColor: color, borderColor: color } : null,
              disabled && styles.disabled,
            ]}
          >
            {!selected && <View style={[styles.dot, { backgroundColor: color }]} />}
            <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.hairline,
    backgroundColor: colors.paper,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontSize: 15, fontWeight: '600', color: colors.ink },
  labelSelected: { color: '#FFFFFF' },
  disabled: { opacity: 0.6 },
});
