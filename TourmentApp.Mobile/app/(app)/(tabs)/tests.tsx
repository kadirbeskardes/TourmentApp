import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, Button, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useRouter, useFocusEffect } from 'expo-router';
import api from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { Colors } from '../../../constants/theme';
import FullScreenLoader from '../../../components/FullScreenLoader';

export default function TestsScreen() {
  const [tests, setTests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { signOut } = useAuth();
  const colorScheme = useColorScheme() || 'light';
  const theme = (colorScheme === 'dark' ? 'dark' : 'light') as keyof typeof Colors;
  const colors = Colors[theme];

  const fetchTests = useCallback(async () => {
    try {
      const response = await api.get('/TestApi');
      console.log('Tests response data type:', typeof response.data, 'Length:', response.data?.length);
      setTests(response.data);
      setErrorMessage(null);
    } catch (error: any) {
      console.error('Failed to fetch tests', error);
      setErrorMessage(error?.message || 'Failed to load tests');
      if (error.response?.status === 401) {
        signOut();
      }
    } finally {
      setIsLoading(false);
    }
  }, [signOut]);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      fetchTests();
    }, [fetchTests])
  );

  if (isLoading) return <FullScreenLoader />;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}> 
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>My Tests</Text>
        <Link href="/(app)/test/create" asChild>
          <Button title="Create New" color={colors.primary} />
        </Link>
      </View>
      {errorMessage && (
        <Text style={[styles.errorText,{color: colors.accent, paddingHorizontal:16}]}>{errorMessage}</Text>
      )}
      <FlatList
        data={tests || []}
        keyExtractor={(item: any, index) => (item?.id ? String(item.id) : `temp-${index}`)}
        renderItem={({ item }: { item: any }) => (
          <Pressable onPress={() => router.push(`/(app)/test/${item.id}`)}>
            <View style={[styles.item, { backgroundColor: colors.card }]}>
              <Text style={[styles.itemText, { color: colors.text }]}>{item?.name}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={[styles.emptyText, { color: colors.text }]}>No tests found. Create one!</Text>}
        onRefresh={fetchTests}
        refreshing={isLoading}
        contentContainerStyle={{ paddingTop: 10 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  item: {
    padding: 20,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 8,
    elevation: 2,
  },
  itemText: {
    fontSize: 16,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
  },
  errorText: { textAlign: 'center', marginBottom: 8 },
});
