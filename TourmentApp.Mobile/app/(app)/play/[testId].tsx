import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ActivityIndicator, Pressable, Image, Dimensions, Animated, Alert
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../../services/api';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { Colors } from '../../../constants/theme';
import FullScreenLoader from '../../../components/FullScreenLoader';
import { FontAwesome } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// Define types for our data to improve code quality
interface Option {
  id: number;
  text: string;
  imageData: string;
}

interface Round {
  roundNumber: number;
  option1: Option;
  option2: Option;
}

type GameStatus = 'loading' | 'playing' | 'voting' | 'finished';

export default function PlayGameScreen() {
  const { testId } = useLocalSearchParams();
  const router = useRouter();

  // State Management
  const [status, setStatus] = useState<GameStatus>('loading');
  const [round, setRound] = useState<Round | null>(null);
  const [winner, setWinner] = useState<Option | null>(null);
  
  // Theme and Colors
  const colorScheme = useColorScheme() || 'light';
  const theme = (colorScheme === 'dark' ? 'dark' : 'light') as keyof typeof Colors;
  const colors = Colors[theme];

  // Animations
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeInAnim = useRef(new Animated.Value(0)).current;

  const fetchCurrentMatchup = useCallback(async () => {
    try {
      const response = await api.get(`/PlayApi/${testId}/current`);
      if (response.data.isFinished) {
        // If the game is already finished when loading, get the winner
        const winnerResponse = await api.post('/PlayApi/choose', { testId: Number(testId), winnerOptionId: -1 }); // Send invalid choice to get winner
        setWinner(winnerResponse.data.winner);
        setStatus('finished');
      } else {
        setRound(response.data);
        setStatus('playing');
      }
    } catch (error) {
      console.error('Failed to fetch matchup', error);
      Alert.alert('Error', 'Could not load the game. Please try again later.');
      router.back();
    } 
  }, [testId, router]);

  useEffect(() => {
    fetchCurrentMatchup();
  }, [fetchCurrentMatchup]);

  useEffect(() => {
    if (status === 'playing' || status === 'finished') {
      Animated.timing(fadeInAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [status, fadeInAnim]);

  const handleChoice = async (winnerOptionId: number) => {
    setStatus('voting');
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 1.05, duration: 150, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true })
    ]).start();

    try {
      const response = await api.post('/PlayApi/choose', {
        testId: Number(testId),
        winnerOptionId,
      });
      
      if (response.data.isFinished) {
        setWinner(response.data.winner);
        setStatus('finished');
      } else {
        setRound(response.data);
        setStatus('playing');
      }
    } catch (error) {
      console.error('Failed to process choice', error);
      Alert.alert('Error', 'An error occurred while submitting your choice.');
      setStatus('playing'); // Revert to playing status on error
    }
  };

  // Render based on status
  if (status === 'loading') {
    return <FullScreenLoader />;
  }

  if (status === 'finished') {
    return (
      <Animated.View style={[styles.centered, { backgroundColor: colors.background, opacity: fadeInAnim }]}>
        <FontAwesome name="trophy" size={100} color={colors.accent} />
        <Text style={[styles.title, { color: colors.text }]}>Tournament Complete!</Text>
        {winner && (
          <View style={styles.winnerContainer}>
            <Text style={[styles.winnerText, { color: colors.text }]}>Winner:</Text>
            {winner.imageData && <Image source={{ uri: `data:image/jpeg;base64,${winner.imageData}` }} style={styles.winnerImage} />}
            <Text style={[styles.winnerText, { color: colors.text }]}>{winner.text}</Text>
          </View>
        )}
         <Pressable onPress={() => router.push('/(app)/(tabs)/tests')}><Text style={{color: colors.primary, marginTop: 20}}>Back to Tests</Text></Pressable>
      </Animated.View>
    );
  }

  if (!round) {
    return <View style={[styles.centered, { backgroundColor: colors.background }]}><Text style={{ color: colors.text }}>Could not load matchup.</Text></View>;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.roundTitle, { color: colors.primary }]}>{`Round ${round.roundNumber}`}</Text>
        <View style={styles.matchupContainer}>
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Pressable style={[styles.optionCard, { backgroundColor: colors.card }]} onPress={() => status !== 'voting' && handleChoice(round.option1.id)} disabled={status === 'voting'}>
                    {round.option1.imageData && <Image source={{ uri: `data:image/jpeg;base64,${round.option1.imageData}` }} style={styles.image} />}
                    <Text style={[styles.optionText, { color: colors.text }]}>{round.option1.text}</Text>
                </Pressable>
            </Animated.View>
            <Text style={[styles.vsText, { color: colors.accent }]}>VS</Text>
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Pressable style={[styles.optionCard, { backgroundColor: colors.card }]} onPress={() => status !== 'voting' && handleChoice(round.option2.id)} disabled={status === 'voting'}>
                    {round.option2.imageData && <Image source={{ uri: `data:image/jpeg;base64,${round.option2.imageData}` }} style={styles.image} />}
                    <Text style={[styles.optionText, { color: colors.text }]}>{round.option2.text}</Text>
                </Pressable>
            </Animated.View>
        </View>
        {status === 'voting' && <ActivityIndicator style={{marginTop: 20}} size="large" color={colors.primary} />}
    </View>
  );
}

const styles = StyleSheet.create({
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 20 },
    roundTitle: { fontSize: 32, fontWeight: 'bold', marginBottom: 20 },
    matchupContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', width: '100%' },
    optionCard: { width: width * 0.4, height: width * 0.5, justifyContent: 'center', alignItems: 'center', borderRadius: 16, padding: 10, elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84 },
    image: { width: '90%', height: '70%', borderRadius: 12 },
    optionText: { fontSize: 16, fontWeight: 'bold', marginTop: 10, textAlign: 'center' },
    vsText: { fontSize: 24, fontWeight: 'bold' },
    title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    winnerContainer: { alignItems: 'center', marginVertical: 20 },
    winnerText: { fontSize: 22, marginVertical: 10, textAlign: 'center' },
    winnerImage: { width: 200, height: 200, borderRadius: 100, marginVertical: 10 },
});