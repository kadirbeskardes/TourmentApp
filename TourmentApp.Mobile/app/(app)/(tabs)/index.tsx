
import { useAuth } from '../../../context/AuthContext';
import { View, Text, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import React from 'react';

export default function HomeScreen() {
  const { signOut, authLoading, authError, clearAuthError } = useAuth();

  React.useEffect(() => {
    if (authError) {
      Alert.alert('Sign Out Error', authError, [{ text: 'OK', onPress: clearAuthError }]);
    }
  }, [authError, clearAuthError]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome!</Text>
      <Text style={styles.subtitle}>You are now logged in.</Text>
      {authLoading ? (
        <ActivityIndicator style={{ marginVertical: 16 }} />
      ) : (
        <Button title="Sign Out" onPress={signOut} />
      )}
    </View>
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
