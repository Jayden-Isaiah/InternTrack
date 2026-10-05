import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import TextField from '../components/TextField';
import { useAuth } from '../context/AuthContext';
import { colors, type } from '../theme';
import { getErrorMessage } from '../utils/errors';

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);

  const submit = async () => {
    if (!email.trim() || !password) {
      setError('Entre ton courriel et ton mot de passe.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      // Succès : le navigateur bascule tout seul vers la liste des candidatures.
    } catch (e) {
      setError(getErrorMessage(e, 'login'));
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <Text style={type.display}>InternSearch</Text>
            <Text style={styles.tagline}>Suis chaque candidature, de l’envoi jusqu’à l’offre.</Text>
          </View>

          <View style={styles.form}>
            <TextField
              label="Courriel"
              value={email}
              onChangeText={setEmail}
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
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submit}
            />
            {error ? (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {error}
              </Text>
            ) : null}
            <Button title="Se connecter" onPress={submit} loading={loading} />
          </View>

          <Pressable onPress={() => navigation.navigate('Register')} accessibilityRole="link" style={styles.switch}>
            <Text style={type.small}>Pas encore de compte ?</Text>
            <Text style={styles.switchAction}>Créer un compte</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.fog },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 36 },
  intro: { gap: 10 },
  tagline: { ...type.body, color: colors.muted, maxWidth: 300 },
  form: { gap: 16 },
  error: { fontSize: 14, lineHeight: 20, color: colors.danger },
  switch: { flexDirection: 'row', gap: 6, alignItems: 'center', paddingVertical: 6 },
  switchAction: { fontSize: 13, fontWeight: '700', color: colors.action },
});
