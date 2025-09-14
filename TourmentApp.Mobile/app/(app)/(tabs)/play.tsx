import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import api from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';

export default function PlayScreen() {
  const [tests, setTests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { signOut } = useAuth();

  const fetchTests = useCallback(async () => {
    try {
      const response = await api.get('/TestApi'); // Fetch user's tests
      console.log('Play tests response data type:', typeof response.data, 'Length:', response.data?.length);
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

  const handleSelectTest = (testId: number) => {
    router.push(`/(app)/play/${testId}`);
  };

  if (isLoading) {
    return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Select a Test to Play</Text>
      </View>
      <FlatList
        data={tests || []}
        keyExtractor={(item: any) => item?.id?.toString() || Math.random().toString()}
        renderItem={({ item }: { item: any }) => (
          <Pressable key={item?.id || Math.random()} onPress={() => handleSelectTest(item.id)}>
            <View style={styles.item}>
              <Text style={styles.itemText}>{item?.name}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>You have no tests to play. Create one in the &apos;Tests&apos; tab.</Text>}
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
