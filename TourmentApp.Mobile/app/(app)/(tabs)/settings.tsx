
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { useAuth } from '../../../context/AuthContext';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { Colors } from '../../../constants/theme';

export default function SettingsScreen() {
  const { signOut, user } = useAuth();
  const colorScheme = useColorScheme() || 'light';
  const theme = (colorScheme === 'dark' ? 'dark' : 'light') as keyof typeof Colors;
  const colors = Colors[theme];

  const isDark = colorScheme === 'dark';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.text }]}>Settings</Text>
      
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.row}>
          <FontAwesome name="user" size={20} color={colors.text} />
          <Text style={[styles.rowText, { color: colors.text }]}>Welcome, {user?.username}!</Text>
          <Text style={[styles.rowSubtext, { color: colors.text }]}>🎪</Text>
        </View>
        <TouchableOpacity style={styles.row}>
            <FontAwesome name="user-o" size={20} color={colors.text} />
            <Text style={[styles.rowText, { color: colors.text }]}>Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.row} onPress={signOut}>
          <FontAwesome name="sign-out" size={20} color={colors.accent} />
          <Text style={[styles.rowText, { color: colors.accent }]}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  card: {
    borderRadius: 12,
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  rowText: {
    fontSize: 16,
    marginLeft: 16,
    flex: 1,
  },
  rowSubtext: {
    fontSize: 20,
    marginLeft: 8,
  },
});
