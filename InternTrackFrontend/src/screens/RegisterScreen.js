import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import TextField from '../components/TextField';
import { useAuth } from '../context/AuthContext';
import { colors, type } from '../theme';
import { getErrorMessage } from '../utils/errors';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen({ navigation }) {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  // Mêmes règles que le backend (@NotBlank, @Email, @Size(min = 8)), vérifiées
  // avant l'envoi pour répondre tout de suite à l'utilisateur.
  const validate = () => {
    const next = {};
    if (!fullName.trim()) next.fullName = 'Entre ton nom complet.';
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Entre une adresse courriel valide.';
    if (password.length < 8) next.password = 'Le mot de passe doit contenir au moins 8 caractères.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    setFormError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await signUp(fullName.trim(), email.trim(), password);
    } catch (e) {
      setFormError(getErrorMessage(e, 'register'));
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <Text style={type.display}>Créer un compte</Text>
            <Text style={styles.tagline}>Ton compte garde tes candidatures privées : toi seul les vois.</Text>
          </View>

          <View style={styles.form}>
            <TextField
              label="Nom complet"
              value={fullName}
              onChangeText={setFullName}
              error={errors.fullName}
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
            />
            <TextField
              ref={emailRef}
              label="Courriel"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <TextField
              ref={passwordRef}
              label="Mot de passe"
              hint="Au moins 8 caractères."
              value={password}
              onChangeText={setPassword}
              error={errors.password}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="go"
              onSubmitEditing={submit}
            />
            {formError ? (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {formError}
              </Text>
            ) : null}
            <Button title="Créer mon compte" onPress={submit} loading={loading} />
          </View>

          <Pressable onPress={() => navigation.goBack()} accessibilityRole="link" style={styles.switch}>
            <Text style={type.small}>Tu as déjà un compte ?</Text>
            <Text style={styles.switchAction}>Se connecter</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.fog },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 32 },
  intro: { gap: 10 },
  tagline: { ...type.body, color: colors.muted, maxWidth: 320 },
  form: { gap: 16 },
  error: { fontSize: 14, lineHeight: 20, color: colors.danger },
  switch: { flexDirection: 'row', gap: 6, alignItems: 'center', paddingVertical: 6 },
  switchAction: { fontSize: 13, fontWeight: '700', color: colors.action },
});
