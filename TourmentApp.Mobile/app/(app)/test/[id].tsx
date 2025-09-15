import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, Image, FlatList, Button } from 'react-native';
import FullScreenLoader from '../../../components/FullScreenLoader';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { Colors } from '../../../constants/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../../services/api';

export default function TestDetailScreen() {
  const { id } = useLocalSearchParams();
  const [test, setTest] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const colorScheme = useColorScheme() || 'light';
  const theme = (colorScheme === 'dark' ? 'dark' : 'light') as keyof typeof Colors;
  const colors = Colors[theme];

  useEffect(() => {
    if (!id) return;

    const fetchTest = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/TestApi/${id}`);
        setTest(response.data);
      } catch (error) {
        console.error('Failed to fetch test details', error);
        Alert.alert('Error', 'Could not load test details.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTest();
  }, [id]);

  const handleDelete = async () => {
    Alert.alert(
      'Delete Test',
      'Are you sure you want to delete this test? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              await api.delete(`/TestApi/${id}`);
              Alert.alert('Success', 'Test deleted successfully.');
              router.back();
            } catch (error) {
              console.error('Failed to delete test', error);
              Alert.alert('Error', 'Could not delete the test.');
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  if (isLoading) return <FullScreenLoader />;

  if (!test) {
  return <View style={styles.centered}><Text style={{color: colors.text}}>Test not found.</Text></View>;
  }

  return (
  <View style={[styles.container,{backgroundColor: colors.background}]}>
    <Text style={[styles.title,{color: colors.text}]}>{test.name}</Text>
    <Text style={[styles.description,{color: colors.text}]}>{test.description || 'No description.'}</Text>

        <Text style={styles.optionsTitle}>Options</Text>
    <FlatList
      data={test?.options || []}
      keyExtractor={(item, index) => (item?.id ? String(item.id) : `temp-${index}`)}
      renderItem={({ item }) => (
        <View style={styles.optionContainer}>
                    {item.imageData && (
                        <Image source={{ uri: `data:image/jpeg;base64,${item.imageData}` }} style={styles.image} />
                    )}
                    <Text style={[styles.optionText,{color: colors.text}]}>{item.text}</Text>
                </View>
            )}
        />

        <View style={styles.deleteButtonContainer}>
            <Button title={isDeleting ? 'Deleting...' : 'Delete Test'} color="red" onPress={handleDelete} disabled={isDeleting} />
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, padding: 16 },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
    description: { fontSize: 16, color: 'gray', marginBottom: 20 },
    optionsTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, borderTopColor: '#eee', borderTopWidth: 1, paddingTop: 20 },
    optionContainer: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomColor: '#eee', borderBottomWidth: 1 },
    image: { width: 50, height: 50, borderRadius: 8, marginRight: 15 },
    optionText: { fontSize: 16 },
    deleteButtonContainer: { marginTop: 20, marginBottom: 20 },
});
