
import { useAuth } from '../../../context/AuthContext';
import { View, Text, StyleSheet, ScrollView, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useEffect, useState } from 'react';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { Colors } from '../../../constants/theme';
import { useRouter } from 'expo-router';
import Card from '../../../components/Card';
import ActionButton from '../../../components/ActionButton';
import api from '../../../services/api';

interface Test {
  id: number;
  name: string;
  description?: string;
  slug?: string;
  // Extend with other Test model properties as needed
}

export default function HomeScreen() {
  const { user } = useAuth();
  const colorScheme = useColorScheme() || 'light';
  const theme = (colorScheme === 'dark' ? 'dark' : 'light') as keyof typeof Colors;
  const colors = Colors[theme];
  const router = useRouter();

  const [activeTests, setActiveTests] = useState<Test[]>([]);
  const [finishedTests, setFinishedTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTests = async () => {
      try {
        setLoading(true);
  // NOTE: Backend exposes current user's tests at GET /api/TestApi (alias /api/TestApi/my-tests also added server-side)
  // The previous path '/TestApi/my-tests' caused a 400 because it matched the 'GET /api/TestApi/{id}' route with a non-int segment.
  const { data } = await api.get<Test[]>('/TestApi');
  // 'isActive' property does not exist on Test model yet; treat all as active for now.
  setActiveTests(data);
  setFinishedTests([]);
      } catch (error) {
        console.error("Failed to fetch tests", error);
        // Optionally, show an error message to the user
      } finally {
        setLoading(false);
      }
    };

    fetchTests();
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.header, { color: colors.primary }]}>🎪 Testival</Text>
        <Text style={[styles.greeting, { color: colors.text }]}>Welcome back, {user?.username || '...'}!</Text>
        <Text style={[styles.subtitle, { color: colors.text }]}>What would you like to do today?</Text>

        <View style={styles.actionsContainer}>
          <ActionButton
            title="Create Test"
            icon="plus-square-o"
            onPress={() => router.push('/test/create')}
          />
          <ActionButton
            title="Browse Tests"
            icon="search"
            onPress={() => router.push('/tests')}
            color={colors.secondary}
          />
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
        ) : (
          <>
            {activeTests.length > 0 && (
              <Card>
                <Text style={[styles.cardTitle, { color: colors.text }]}>Active Tournaments</Text>
                <FlatList
                  data={activeTests}
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => (
                    <View style={styles.listItem}>
                      <Text style={{ color: colors.text }}>{item.name}</Text>
                    </View>
                  )}
                />
              </Card>
            )}

            {finishedTests.length > 0 && (
              <Card>
                <Text style={[styles.cardTitle, { color: colors.text }]}>Finished Tournaments</Text>
                <FlatList
                  data={finishedTests}
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => (
                    <View style={styles.listItem}>
                      <Text style={{ color: colors.text }}>{item.name}</Text>
                      {/* You can add result info here if available */}
                    </View>
                  )}
                />
              </Card>
            )}

            {!activeTests.length && !finishedTests.length && (
                 <Card>
                    <Text style={{color: colors.text, textAlign: 'center'}}>No tournaments found. Create one to get started!</Text>
                 </Card>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'gray',
    textAlign: 'center',
    marginBottom: 32,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
});
