import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme';

export default function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, style }) {
  const inactive = disabled || loading;
  const spinnerColor = variant === 'primary' ? '#FFFFFF' : colors.action;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles[`${variant}Pressed`],
        inactive && styles.inactive,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} />
      ) : (
        <Text style={[styles.label, styles[`${variant}Label`]]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 50,
    borderRadius: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 16, fontWeight: '700', letterSpacing: -0.1 },
  inactive: { opacity: 0.55 },

  primary: { backgroundColor: colors.action },
  primaryPressed: { backgroundColor: colors.actionPressed },
  primaryLabel: { color: '#FFFFFF' },

  secondary: { borderWidth: 1.5, borderColor: colors.action, backgroundColor: 'transparent' },
  secondaryPressed: { backgroundColor: '#DCE7ED' },
  secondaryLabel: { color: colors.action },

  danger: { borderWidth: 1.5, borderColor: colors.danger, backgroundColor: 'transparent' },
  dangerPressed: { backgroundColor: colors.dangerSoft },
  dangerLabel: { color: colors.danger },

  ghost: { minHeight: 40, paddingHorizontal: 8, backgroundColor: 'transparent' },
  ghostPressed: { backgroundColor: '#DCE3E8' },
  ghostLabel: { color: colors.muted, fontSize: 15, fontWeight: '600' },
});
