import { AuthProvider, useAuth } from '../context/AuthContext';
import { Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import ErrorBoundary from '../components/ErrorBoundary';

export default function RootLayout() {
  return (
    <AuthProvider>
      <ErrorBoundary>
        <RootLayoutNav />
      </ErrorBoundary>
    </AuthProvider>
  );
}

function RootLayoutNav() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" /></View>;
  }

  // Conditionally render the correct stack based on the session state.
  if (session) {
    // User is signed in. Render the (app) stack.
    return (
        <Stack>
            <Stack.Screen name="(app)" options={{ headerShown: false }} />
        </Stack>
    );
  } else {
    // User is not signed in. Render the (auth) stack.
    return (
        <Stack>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        </Stack>
    );
  }
}
