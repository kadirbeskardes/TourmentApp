import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { Colors } from '../../constants/theme';

interface ActionButtonProps {
  title: string;
  icon: React.ComponentProps<typeof FontAwesome>['name'];
  onPress: () => void;
  color?: string;
  textColor?: string;
}

export default function ActionButton({ title, icon, onPress, color, textColor }: ActionButtonProps) {
  const colorScheme = useColorScheme() || 'light';
  const theme = (colorScheme === 'dark' ? 'dark' : 'light') as keyof typeof Colors;
  const colors = Colors[theme];

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: color || colors.primary }]}
      onPress={onPress}>
      <FontAwesome name={icon} size={20} color={textColor || colors.background} />
      <Text style={[styles.text, { color: textColor || colors.background }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 12,
    marginHorizontal: 8,
    elevation: 3,
  },
  text: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
