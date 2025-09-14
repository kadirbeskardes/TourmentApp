import { Stack } from 'expo-router';

export default function AuthLayout() {
  // This layout can be used to configure a stack navigator for the auth screens.
  return <Stack screenOptions={{ headerShown: false }} />;
}
