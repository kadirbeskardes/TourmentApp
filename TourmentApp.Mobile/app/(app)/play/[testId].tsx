import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ActivityIndicator, Pressable, Image, Dimensions
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../../services/api';

const { width } = Dimensions.get('window');

export default function PlayGameScreen() {
  const { testId } = useLocalSearchParams();
  const [round, setRound] = useState<any>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [winner, setWinner] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVoting, setIsVoting] = useState(false);
  const router = useRouter();

  const fetchCurrentMatchup = useCallback(async () => {
    try {
      const response = await api.get(`/PlayApi/${testId}/current`);
      if (response.data.isFinished) {
        // This case should be handled after a choice is made, but as a safeguard:
        // If there's a winner from a previous round, show it.
        if (round?.winnerOption) {
            setWinner(round.winnerOption);
        }
        setIsFinished(true);
      } else {
        setRound(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch matchup', error);
    } finally {
      setIsLoading(false);
    }
  }, [testId, round?.winnerOption]);

  useEffect(() => {
    fetchCurrentMatchup();
  }, [testId, fetchCurrentMatchup]);

  const handleChoice = async (winnerOptionId: number) => {
    setIsVoting(true);
    try {
      const response = await api.post('/PlayApi/choose', {
        testId: Number(testId),
        winnerOptionId,
      });
      if (response.data.isFinished) {
        const finalWinner = round.option1.id === winnerOptionId ? round.option1 : round.option2;
        setWinner(finalWinner);
        setIsFinished(true);
      } else {
        setRound(response.data);
      }
    } catch (error) {
      console.error('Failed to process choice', error);
    } finally {
      setIsVoting(false);
    }
  };

  if (isLoading) {
    return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
  }

  if (isFinished) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Tournament Complete!</Text>
        {winner && (
          <View style={styles.winnerContainer}>
            <Text style={styles.winnerText}>Winner:</Text>
            <Image source={{ uri: `data:image/jpeg;base64,${winner.imageData}` }} style={styles.winnerImage} />
            <Text style={styles.winnerText}>{winner.text}</Text>
          </View>
        )}
         <Pressable onPress={() => router.back()}><Text style={{color: 'blue', marginTop: 20}}>Back to list</Text></Pressable>
      </View>
    );
  }

  if (!round) {
    return <View style={styles.centered}><Text>Could not load matchup.</Text></View>;
  }

  return (
    <View style={styles.container}>
        <Pressable style={styles.option} onPress={() => !isVoting && handleChoice(round.option1.id)} disabled={isVoting}>
            {round.option1.imageData && <Image source={{ uri: `data:image/jpeg;base64,${round.option1.imageData}` }} style={styles.image} />}
            <Text style={styles.optionText}>{round.option1.text}</Text>
        </Pressable>
        <Text style={styles.vsText}>VS</Text>
        <Pressable style={styles.option} onPress={() => !isVoting && handleChoice(round.option2.id)} disabled={isVoting}>
            {round.option2.imageData && <Image source={{ uri: `data:image/jpeg;base64,${round.option2.imageData}` }} style={styles.image} />}
            <Text style={styles.optionText}>{round.option2.text}</Text>
        </Pressable>
        {isVoting && <ActivityIndicator style={{marginTop: 20}} size="large" />}
    </View>
  );
}

const styles = StyleSheet.create({
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
    container: { flex: 1, justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#fff', paddingVertical: 20 },
    option: { width: width * 0.8, height: width * 0.8, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#ddd', borderRadius: 16, padding: 10 },
    image: { width: '90%', height: '80%', borderRadius: 12 },
    optionText: { fontSize: 18, fontWeight: 'bold', marginTop: 10 },
    vsText: { fontSize: 24, fontWeight: 'bold' },
    title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
    winnerContainer: { alignItems: 'center' },
    winnerText: { fontSize: 22, marginVertical: 10 },
    winnerImage: { width: 200, height: 200, borderRadius: 100 },
});
