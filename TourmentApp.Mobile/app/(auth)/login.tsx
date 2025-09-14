
import { useAuth } from '../../context/AuthContext';
import { useRouter, Link } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { signIn, authLoading, authError, clearAuthError, session } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authError) {
      Alert.alert('Login Failed', authError, [{ text: 'OK', onPress: clearAuthError }]);
    }
  }, [authError, clearAuthError]);

  // Eğer session güncellendiyse, ana ekrana yönlendir
  useEffect(() => {
    if (session) {
      router.replace('/(app)/(tabs)' as any);
    }
  }, [session, router]);

  const handleLogin = async () => {
    try {
      await signIn(username, password);
      // Başarılıysa yönlendirme yukarıdaki useEffect ile yapılacak
    } catch {
      // handled by context
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      {authLoading ? (
        <ActivityIndicator style={{ marginVertical: 16 }} />
      ) : (
        <Button title="Sign In" onPress={handleLogin} />
      )}
      <View style={styles.linkContainer}>
        <Link href="/(auth)/register" asChild>
            <Text style={styles.link}>Don&apos;t have an account? Sign up</Text>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    height: 44,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  linkContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  link: {
    color: '#007BFF',
  },
});
