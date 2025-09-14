import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, Button, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { Link, useRouter, useFocusEffect } from 'expo-router';
import api from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';

export default function TestsScreen() {
  const [tests, setTests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { signOut } = useAuth();

  const fetchTests = useCallback(async () => {
    try {
      const response = await api.get('/TestApi');
      console.log('Tests response data type:', typeof response.data, 'Length:', response.data?.length);
      setTests(response.data);
    } catch (error: any) {
      console.error('Failed to fetch tests', error);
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

  if (isLoading) {
    return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Tests</Text>
        <Link href="/(app)/test/create" asChild>
          <Button title="Create New" />
        </Link>
      </View>
      <FlatList
        data={tests || []}
        keyExtractor={(item: any) => item?.id?.toString() || Math.random().toString()}
        renderItem={({ item }: { item: any }) => (
          <Pressable key={item?.id || Math.random()} onPress={() => router.push(`/(app)/test/${item.id}`)}>
            <View style={styles.item}>
              <Text style={styles.itemText}>{item?.name}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No tests found. Create one!</Text>}
        onRefresh={fetchTests}
        refreshing={isLoading}
        contentContainerStyle={{ paddingTop: 10 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    paddingTop: 40, // For status bar
    backgroundColor: '#f0f0f0',
  },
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
    backgroundColor: '#fff',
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
    color: 'gray',
  },
});
