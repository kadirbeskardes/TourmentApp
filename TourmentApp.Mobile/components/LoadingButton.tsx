import React from 'react';
import { Pressable, Text, StyleSheet, ActivityIndicator, PressableProps } from 'react-native';
import { useColorScheme } from '../hooks/use-color-scheme';
import { Colors } from '../constants/theme';

interface LoadingButtonProps extends PressableProps {
  title: string;
  loading?: boolean;
}

export const LoadingButton: React.FC<LoadingButtonProps> = ({ title, loading, disabled, style, ...rest }) => {
  const colorScheme = useColorScheme() || 'light';
  const theme = (colorScheme === 'dark' ? 'dark' : 'light') as keyof typeof Colors;
  const colors = Colors[theme];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.primary, opacity: (disabled || loading) ? 0.6 : pressed ? 0.85 : 1 },
        style as any,
      ]}
      {...rest}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.title}>{title}</Text>}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: { paddingVertical: 14, borderRadius: 8, alignItems: 'center' },
  title: { color: '#fff', fontWeight: '600', fontSize: 16 },
});

export default LoadingButton;