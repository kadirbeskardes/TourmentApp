
import { useAuth } from '../../../context/AuthContext';
import { View, Text, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import React from 'react';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { Colors } from '../../../constants/theme';

export default function HomeScreen() {
  const { signOut, authLoading, authError, clearAuthError } = useAuth();
  const colorScheme = useColorScheme() || 'light';
  const theme = (colorScheme === 'dark' ? 'dark' : 'light') as keyof typeof Colors;
  const colors = Colors[theme];

  React.useEffect(() => {
    if (authError) {
      Alert.alert('Sign Out Error', authError, [{ text: 'OK', onPress: clearAuthError }]);
    }
  }, [authError, clearAuthError]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}> 
      <Text style={[styles.title, { color: colors.text }]}>Welcome!</Text>
      <Text style={[styles.subtitle, { color: colors.text }]}>You are now logged in.</Text>
      {authLoading ? (
        <ActivityIndicator style={{ marginVertical: 16 }} color={colors.primary} />
      ) : (
        <Button title="Sign Out" onPress={signOut} color={colors.primary} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
  },
});
