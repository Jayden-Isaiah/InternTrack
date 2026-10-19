import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { deleteApplication, getApplication, updateApplicationStatus } from '../api/applications';
import Button from '../components/Button';
import StatusChips from '../components/StatusChips';
import { colors, STATUS, type } from '../theme';
import { confirmAction } from '../utils/confirm';
import { formatDate } from '../utils/date';
import { getErrorMessage } from '../utils/errors';

export default function ApplicationDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const insets = useSafeAreaInsets();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItem(await getApplication(id));
      setError('');
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Au retour de l'écran de modification, on recharge la candidature sans afficher de spinner.
  useFocusEffect(
    useCallback(() => {
      getApplication(id)
        .then(setItem)
        .catch(() => {});
    }, [id]),
  );

  const changeStatus = async (status) => {
    if (!item || status === item.status || saving) return;
    const previous = item;
    setItem({ ...item, status }); // affichage immédiat, annulé si le serveur refuse
    setSaving(true);
    setError('');
    try {
      setItem(await updateApplicationStatus(id, status));
    } catch (e) {
      setItem(previous);
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    const confirmed = await confirmAction({
      title: 'Supprimer cette candidature ?',
      message: `${item.companyName} sera retirée de ta liste. Cette action est définitive.`,
      confirmLabel: 'Supprimer',
      destructive: true,
    });
    if (!confirmed) return;
    setDeleting(true);
    try {
      await deleteApplication(id);
      navigation.goBack();
    } catch (e) {
      setError(getErrorMessage(e));
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.action} />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.center}>
        <Text style={[type.body, styles.errorText]}>{error || 'Candidature introuvable.'}</Text>
        <Button title="Réessayer" variant="secondary" onPress={load} />
      </View>
    );
  }

  const status = STATUS[item.status];

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.heading}>
        <Text style={type.display}>{item.companyName}</Text>
        <Text style={styles.position}>{item.position}</Text>
        <Text style={type.small}>
          Candidature envoyée le {formatDate(item.appliedDate)}
          {status ? ` · ${status.label}` : ''}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={type.label}>Statut</Text>
        <StatusChips value={item.status} onChange={changeStatus} disabled={saving || deleting} />
      </View>

      <View style={styles.section}>
        <Text style={type.label}>Notes</Text>
        <Text style={item.notes ? type.body : styles.noNotes}>{item.notes || 'Aucune note pour cette candidature.'}</Text>
      </View>

      {error ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}

      <Button
        title="Modifier la candidature"
        variant="secondary"
        onPress={() => navigation.navigate('AddApplication', { application: item })}
        disabled={saving || deleting}
      />
      <Button title="Supprimer la candidature" variant="danger" onPress={remove} loading={deleting} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, backgroundColor: colors.fog },
  content: { padding: 20, gap: 28 },
  heading: { gap: 6 },
  position: { fontSize: 19, lineHeight: 26, color: colors.muted },
  section: { gap: 10 },
  noNotes: { ...type.body, color: colors.muted },
  errorText: { fontSize: 14, lineHeight: 20, color: colors.danger },
});