import { forwardRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, type } from '../theme';

const TextField = forwardRef(function TextField({ label, hint, error, multiline, style, ...inputProps }, ref) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      <Text style={type.label}>{label}</Text>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        placeholderTextColor="#98A4AE"
        multiline={multiline}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          multiline && styles.multiline,
          focused && styles.focused,
          error && styles.invalid,
          style,
        ]}
        {...inputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={type.small}>{hint}</Text> : null}
    </View>
  );
});

export default TextField;

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  input: {
    minHeight: 50,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.hairline,
    backgroundColor: colors.paper,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.ink,
  },
  multiline: { minHeight: 110, paddingTop: 12, textAlignVertical: 'top' },
  focused: { borderColor: colors.action },
  invalid: { borderColor: colors.danger },
  error: { fontSize: 13, lineHeight: 18, color: colors.danger },
});
