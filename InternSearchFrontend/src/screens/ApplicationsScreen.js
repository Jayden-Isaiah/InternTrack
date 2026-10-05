import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { listApplications } from '../api/applications';
import ApplicationRow from '../components/ApplicationRow';
import Button from '../components/Button';
import PipelineBar from '../components/PipelineBar';
import { useAuth } from '../context/AuthContext';
import { colors, STATUS, STATUS_ORDER, type } from '../theme';
import { getErrorMessage } from '../utils/errors';

export default function ApplicationsScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await listApplications();
      // Plus récentes d'abord.
      data.sort((a, b) => String(b.appliedDate).localeCompare(String(a.appliedDate)) || b.id - a.id);
      setItems(data);
      setError('');
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Recharge la liste à chaque retour sur cet écran (après un ajout, une suppression…).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const counts = useMemo(() => {
    const result = Object.fromEntries(STATUS_ORDER.map((key) => [key, 0]));
    items.forEach((item) => {
      if (result[item.status] !== undefined) result[item.status] += 1;
    });
    return result;
  }, [items]);

  const visible = useMemo(
    () => (filter ? items.filter((item) => item.status === filter) : items),
    [items, filter]
  );

  const firstName = user?.fullName?.trim().split(/\s+/)[0] ?? '';

  const header = (
    <View style={styles.listHeader}>
      <View style={styles.topRow}>
        <View style={styles.flex}>
          <Text style={type.small}>{firstName ? `Bonjour ${firstName}` : 'Bonjour'}</Text>
          <Text style={type.display}>Candidatures</Text>
        </View>
        <Button title="Se déconnecter" variant="ghost" onPress={signOut} />
      </View>

      <PipelineBar counts={counts} total={items.length} selected={filter} onSelect={setFilter} />

      {error ? (
        <View style={styles.errorBox} accessibilityLiveRegion="polite">
          <Text style={styles.errorText}>{error}</Text>
          <Button title="Réessayer" variant="secondary" onPress={load} style={styles.retry} />
        </View>
      ) : null}
    </View>
  );

  const empty = loading ? null : error ? null : items.length === 0 ? (
    <View style={styles.empty}>
      <Text style={type.title}>Aucune candidature pour l’instant</Text>
      <Text style={styles.emptyText}>Ajoute la première pour suivre sa progression, de l’envoi jusqu’à l’offre.</Text>
      <Button title="Ajouter une candidature" onPress={() => navigation.navigate('AddApplication')} />
    </View>
  ) : (
    <View style={styles.empty}>
      <Text style={type.title}>Rien dans « {STATUS[filter]?.label} »</Text>
      <Text style={styles.emptyText}>Aucune candidature n’a ce statut pour le moment.</Text>
      <Button title="Voir toutes les candidatures" variant="secondary" onPress={() => setFilter(null)} />
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.action} />
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <ApplicationRow item={item} onPress={() => navigation.navigate('ApplicationDetail', { id: item.id })} />
          )}
          ListHeaderComponent={header}
          ListEmptyComponent={empty}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 96 }]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load();
              }}
              tintColor={colors.action}
              colors={[colors.action]}
            />
          }
        />
      )}

      <View style={[styles.addBar, { paddingBottom: Math.max(insets.bottom, 16) }]} pointerEvents="box-none">
        <Button title="Ajouter une candidature" onPress={() => navigation.navigate('AddApplication')} style={styles.addButton} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.fog },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  listContent: { paddingHorizontal: 20, flexGrow: 1 },
  listHeader: { gap: 20, paddingTop: 12, paddingBottom: 8 },
  topRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  errorBox: { gap: 10, padding: 14, borderRadius: 10, backgroundColor: colors.dangerSoft },
  errorText: { fontSize: 14, lineHeight: 20, color: colors.danger },
  retry: { alignSelf: 'flex-start', minHeight: 40 },
  empty: { gap: 12, paddingTop: 36, alignItems: 'flex-start' },
  emptyText: { ...type.body, color: colors.muted, marginBottom: 8, maxWidth: 320 },
  addBar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 12 },
  addButton: { shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
});
