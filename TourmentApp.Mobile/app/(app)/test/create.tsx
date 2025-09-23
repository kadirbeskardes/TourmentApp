import React, { useState } from 'react';
import {
  View, Text, TextInput, Button, StyleSheet, Alert, FlatList, Image, Pressable
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import api from '../../../services/api';

interface Option {
  id: string; // Unique ID for the key prop
  text: string;
  imageData: string | null; // base64 string
}

export default function CreateTestScreen() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState<Option[]>([
    { id: `1-${Date.now()}`, text: '', imageData: null },
    { id: `2-${Date.now()}`, text: '', imageData: null },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleAddOption = () => {
    const newId = `${options.length + 1}-${Date.now()}`;
    setOptions([...options, { id: newId, text: '', imageData: null }]);
  };

  const handleOptionTextChange = (text: string, id: string) => {
    setOptions(currentOptions =>
      currentOptions.map(opt => (opt.id === id ? { ...opt, text } : opt))
    );
  };

  const pickImage = async (id: string) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true, // Request base64 data
    });

    if (!result.canceled && result.assets[0].base64) {
        setOptions(currentOptions =>
            currentOptions.map(opt => (opt.id === id ? { ...opt, imageData: result.assets[0].base64 || null } : opt))
        );
    }
  };

  const handleSubmit = async () => {
    if (!name || options.some(opt => !opt.text)) {
      Alert.alert('Error', 'Test name and all option texts are required.');
      return;
    }
    setIsSubmitting(true);
    try {
      const request = {
        name,
        description,
        options: options.map(opt => ({ 
          text: opt.text, 
          imageData: opt.imageData // Base64 string - backend will handle conversion
        })),
      };
      await api.post('/TestApi', request);
      router.back(); // Go back to the list screen
    } catch (error) {
      console.error('Failed to create test', error);
      Alert.alert('Error', 'Failed to create the test.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Test Name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g., My Awesome Tournament" />

      <Text style={styles.label}>Description</Text>
      <TextInput style={styles.input} value={description} onChangeText={setDescription} placeholder="Optional description" />

      <Text style={styles.label}>Options</Text>
      <FlatList
        data={options}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View key={item.id} style={styles.optionContainer}>
            <TextInput
              style={styles.optionInput}
              value={item.text}
              onChangeText={(text) => handleOptionTextChange(text, item.id)}
              placeholder={`Option ${index + 1}`}
            />
            <Pressable onPress={() => pickImage(item.id)}>
              {item.imageData ? (
                <Image source={{ uri: `data:image/jpeg;base64,${item.imageData}` }} style={styles.image} />
              ) : (
                <View style={styles.imagePlaceholder}><Text>Pick Image</Text></View>
              )}
            </Pressable>
          </View>
        )}
        ListFooterComponent={
          <>
            <Button title="Add Another Option" onPress={handleAddOption} />
            <View style={styles.submitButtonContainer}>
              <Button title={isSubmitting ? 'Creating...' : 'Create Test'} onPress={handleSubmit} disabled={isSubmitting} />
            </View>
          </>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: '#fff' },
    label: { fontSize: 16, fontWeight: 'bold', marginTop: 10, marginBottom: 5 },
    input: { height: 40, borderColor: 'gray', borderWidth: 1, marginBottom: 10, paddingHorizontal: 8, borderRadius: 4 },
    optionContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    optionInput: { flex: 1, height: 40, borderColor: 'gray', borderWidth: 1, paddingHorizontal: 8, borderRadius: 4 },
    image: { width: 40, height: 40, marginLeft: 10, borderRadius: 4, backgroundColor: '#eee' },
    imagePlaceholder: { width: 80, height: 40, marginLeft: 10, justifyContent: 'center', alignItems: 'center', backgroundColor: '#eee', borderRadius: 4 },
    submitButtonContainer: { marginTop: 20, marginBottom: 40 },
});
