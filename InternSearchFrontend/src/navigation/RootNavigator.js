import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import AddApplicationScreen from '../screens/AddApplicationScreen';
import ApplicationDetailScreen from '../screens/ApplicationDetailScreen';
import ApplicationsScreen from '../screens/ApplicationsScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator();

const appScreenOptions = {
  headerStyle: { backgroundColor: colors.fog },
  headerShadowVisible: false,
  headerTintColor: colors.ink,
  headerTitleStyle: { fontWeight: '700' },
  headerBackTitle: 'Retour',
  contentStyle: { backgroundColor: colors.fog },
};

export default function RootNavigator() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.fog }}>
        <ActivityIndicator size="large" color={colors.action} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={appScreenOptions}>
        {user ? (
          // Connecté : seuls ces écrans existent.
          <>
            <Stack.Screen name="Applications" component={ApplicationsScreen} options={{ headerShown: false }} />
            <Stack.Screen name="AddApplication" component={AddApplicationScreen} options={{ title: 'Nouvelle candidature' }} />
            <Stack.Screen name="ApplicationDetail" component={ApplicationDetailScreen} options={{ title: '' }} />
          </>
        ) : (
          // Déconnecté : seuls ces écrans existent (impossible d'accéder aux autres).
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
