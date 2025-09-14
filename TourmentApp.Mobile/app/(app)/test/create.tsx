import React, { useState } from 'react';
import {
  View, Text, TextInput, Button, StyleSheet, Alert, ScrollView, Image, Pressable
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import api from '../../../services/api';

interface Option {
  text: string;
  imageData: string | null; // base64 string
}

export default function CreateTestScreen() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState<Option[]>([{ text: '', imageData: null }, { text: '', imageData: null }]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleAddOption = () => {
    setOptions([...options, { text: '', imageData: null }]);
  };

  const handleOptionTextChange = (text: string, index: number) => {
    const newOptions = [...options];
    newOptions[index].text = text;
    setOptions(newOptions);
  };

  const pickImage = async (index: number) => {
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
      const newOptions = [...options];
      newOptions[index].imageData = result.assets[0].base64;
      setOptions(newOptions);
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
        options: options.map(opt => ({ text: opt.text, imageData: opt.imageData })),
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
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Test Name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g., My Awesome Tournament" />

      <Text style={styles.label}>Description</Text>
      <TextInput style={styles.input} value={description} onChangeText={setDescription} placeholder="Optional description" />

      <Text style={styles.label}>Options</Text>
      {options.map((option, index) => (
        <View key={index} style={styles.optionContainer}>
          <TextInput
            style={styles.optionInput}
            value={option.text}
            onChangeText={(text) => handleOptionTextChange(text, index)}
            placeholder={`Option ${index + 1}`}
          />
          <Pressable onPress={() => pickImage(index)}>
            {option.imageData ? (
              <Image source={{ uri: `data:image/jpeg;base64,${option.imageData}` }} style={styles.image} />
            ) : (
              <View style={styles.imagePlaceholder}><Text>Pick Image</Text></View>
            )}
          </Pressable>
        </View>
      ))}
      <Button title="Add Another Option" onPress={handleAddOption} />

      <View style={styles.submitButtonContainer}>
        <Button title={isSubmitting ? 'Creating...' : 'Create Test'} onPress={handleSubmit} disabled={isSubmitting} />
      </View>
    </ScrollView>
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
