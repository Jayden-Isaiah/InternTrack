import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createApplication } from '../api/applications';
import Button from '../components/Button';
import StatusChips from '../components/StatusChips';
import TextField from '../components/TextField';
import { colors, type } from '../theme';
import { isValidISODate, maskDateInput, todayISO } from '../utils/date';
import { getErrorMessage } from '../utils/errors';

export default function AddApplicationScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [companyName, setCompanyName] = useState('');
  const [position, setPosition] = useState('');
  const [appliedDate, setAppliedDate] = useState(todayISO());
  const [status, setStatus] = useState('APPLIED');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const positionRef = useRef(null);
  const dateRef = useRef(null);

  const validate = () => {
    const next = {};
    if (!companyName.trim()) next.companyName = 'Entre le nom de l’entreprise.';
    if (!position.trim()) next.position = 'Entre le titre du poste.';
    if (!isValidISODate(appliedDate)) next.appliedDate = 'Utilise une date valide au format AAAA-MM-JJ.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    setFormError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await createApplication({
        companyName: companyName.trim(),
        position: position.trim(),
        appliedDate,
        status,
        notes: notes.trim() || null,
      });
      navigation.goBack();
    } catch (e) {
      setFormError(getErrorMessage(e));
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <TextField
          label="Entreprise"
          value={companyName}
          onChangeText={setCompanyName}
          error={errors.companyName}
          autoCapitalize="words"
          returnKeyType="next"
          onSubmitEditing={() => positionRef.current?.focus()}
        />
        <TextField
          ref={positionRef}
          label="Poste"
          placeholder="Stagiaire en développement"
          value={position}
          onChangeText={setPosition}
          error={errors.position}
          returnKeyType="next"
          onSubmitEditing={() => dateRef.current?.focus()}
        />
        <TextField
          ref={dateRef}
          label="Date de candidature"
          hint="Format AAAA-MM-JJ."
          value={appliedDate}
          onChangeText={(text) => setAppliedDate(maskDateInput(text))}
          error={errors.appliedDate}
          keyboardType="number-pad"
          maxLength={10}
        />

        <View style={styles.group}>
          <Text style={type.label}>Statut</Text>
          <StatusChips value={status} onChange={setStatus} />
        </View>

        <TextField
          label="Notes"
          hint="Facultatif : contact, lien de l’offre, suivi à faire."
          value={notes}
          onChangeText={setNotes}
          multiline
        />

        {formError ? (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {formError}
          </Text>
        ) : null}

        <Button title="Ajouter la candidature" onPress={submit} loading={loading} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.fog },
  content: { padding: 20, gap: 20 },
  group: { gap: 10 },
  error: { fontSize: 14, lineHeight: 20, color: colors.danger },
});
