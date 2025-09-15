import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useColorScheme } from '../hooks/use-color-scheme';
import { Colors } from '../constants/theme';

interface State { hasError: boolean; error?: any }

export class ErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }
  componentDidCatch(error: any, info: any) {
    console.log('[Boundary] error', error, info);
  }
  reset = () => this.setState({ hasError: false, error: undefined });
  render() {
    if (this.state.hasError) {
      return <Fallback onRetry={this.reset} error={this.state.error} />;
    }
    return this.props.children;
  }
}

const Fallback = ({ onRetry, error }: { onRetry: () => void; error?: any }) => {
  const colorScheme = useColorScheme() || 'light';
  const theme = (colorScheme === 'dark' ? 'dark' : 'light') as keyof typeof Colors;
  const colors = Colors[theme];
  return (
    <View style={[styles.container,{backgroundColor: colors.background}]}> 
      <Text style={[styles.title,{color: colors.text}]}>Something went wrong</Text>
      {error?.message && <Text style={[styles.message,{color: colors.text}]}>{error.message}</Text>}
      <Pressable onPress={onRetry} style={[styles.button,{backgroundColor: colors.primary}]}> 
        <Text style={styles.buttonText}>Retry</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
  message: { fontSize: 14, opacity: 0.8, marginBottom: 20, textAlign: 'center' },
  button: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  buttonText: { color: '#fff', fontWeight: '600' },
});

export default ErrorBoundary;