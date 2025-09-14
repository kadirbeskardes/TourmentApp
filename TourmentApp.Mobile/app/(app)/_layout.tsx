import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="test/create" options={{ title: 'Create Test', presentation: 'modal' }} />
      <Stack.Screen name="test/[id]" options={{ title: 'Test Details' }} />
      <Stack.Screen name="play/[testId]" options={{ title: 'Play Tournament' }} />
    </Stack>
  );
}
