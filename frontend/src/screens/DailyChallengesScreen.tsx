import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

interface Challenge {
  id: string;
  challenge_type: string;
  title: string;
  description: string;
  objective: number;
  reward_tokens: number;
  reward_passes: number;
  difficulty: 'easy' | 'normal' | 'hard';
  progress: {
    current_progress: number;
    completed: boolean;
    claimed: boolean;
  };
}

const API_BASE_URL = 'http://27.51.4.24:3000/api';

interface DailyChallengesScreenProps {
  onRewardClaimed?: (tokens: number, passes: number) => void;
}

export default function DailyChallengesScreen({ onRewardClaimed }: DailyChallengesScreenProps = {}) {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string>('');

  useEffect(() => {
    const initScreen = async () => {
      try {
        const id = await AsyncStorage.getItem('userId');
        if (id) {
          setUserId(id);
          await fetchChallenges(id);
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.error('Error initializing challenges:', error);
        setLoading(false);
      }
    };
    initScreen();
  }, []);

  const fetchChallenges = async (id: string) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/challenges/today`, {
        headers: {
          'x-user-id': id,
        },
      });
      setChallenges(response.data);
    } catch (error) {
      console.error('Fetch challenges error:', error);
    } finally {
      setLoading(false);
    }
  };

  const claimReward = async (challengeId: string) => {
    if (!userId) return;
    try {
      const response = await axios.post(`${API_BASE_URL}/challenges/claim/${challengeId}`, {}, {
        headers: {
          'x-user-id': userId,
        },
      });

      // Notify parent of reward claim to update balance
      if (onRewardClaimed) {
        onRewardClaimed(response.data.reward_tokens || 0, response.data.reward_passes || 0);
      }

      await fetchChallenges(userId);
    } catch (error) {
      console.error('Claim reward error:', error);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return '#4CAF50';
      case 'normal':
        return '#2196F3';
      case 'hard':
        return '#FF5722';
      default:
        return '#9C27B0';
    }
  };

  const getProgressPercentage = (current: number, objective: number) => {
    return Math.min((current / objective) * 100, 100);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.title}>🎯 Daily Challenges</Text>
            <TouchableOpacity onPress={() => userId && fetchChallenges(userId)}>
              <Text style={styles.refreshIcon}>🔄</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.subtitle}>Complete challenges to earn rewards!</Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FFD700" />
            <Text style={styles.loadingText}>Loading challenges...</Text>
          </View>
        ) : challenges.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No challenges available</Text>
          </View>
        ) : (
          <View style={styles.challengesContainer}>
            {challenges.map((challenge) => (
              <View
                key={challenge.id}
                style={[
                  styles.challengeCard,
                  challenge.progress.claimed && styles.claimedCard,
                ]}
              >
                <View style={styles.challengeHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.challengeTitle}>{challenge.title}</Text>
                    <Text style={styles.challengeDescription}>{challenge.description}</Text>
                  </View>
                  <View
                    style={[
                      styles.difficultyBadge,
                      { backgroundColor: getDifficultyColor(challenge.difficulty) },
                    ]}
                  >
                    <Text style={styles.difficultyText}>{challenge.difficulty.toUpperCase()}</Text>
                  </View>
                </View>

                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${getProgressPercentage(challenge.progress.current_progress, challenge.objective)}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {challenge.progress.current_progress} / {challenge.objective}
                  </Text>
                </View>

                <View style={styles.rewardContainer}>
                  {challenge.reward_tokens > 0 && (
                    <Text style={styles.rewardText}>💰 +{challenge.reward_tokens.toLocaleString()}</Text>
                  )}
                  {challenge.reward_passes > 0 && (
                    <Text style={styles.rewardText}>🎫 +{challenge.reward_passes}</Text>
                  )}
                </View>

                <TouchableOpacity
                  style={[
                    styles.claimButton,
                    !challenge.progress.completed && styles.disabledButton,
                    challenge.progress.claimed && styles.claimedButton,
                  ]}
                  onPress={() => claimReward(challenge.id)}
                  disabled={!challenge.progress.completed || challenge.progress.claimed}
                >
                  <Text style={styles.buttonText}>
                    {challenge.progress.claimed
                      ? '✓ Claimed'
                      : challenge.progress.completed
                      ? '🎁 Claim Reward'
                      : '🔒 In Progress'}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    padding: 16,
    paddingBottom: 20,
  },
  header: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FFD700',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  refreshIcon: {
    fontSize: 24,
    padding: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#aaa',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    color: '#aaa',
    fontSize: 14,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#aaa',
    fontSize: 14,
  },
  challengesContainer: {
    gap: 16,
  },
  challengeCard: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
  },
  claimedCard: {
    opacity: 0.6,
    borderLeftColor: '#4CAF50',
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  challengeDescription: {
    fontSize: 13,
    color: '#aaa',
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 10,
  },
  difficultyText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBar: {
    backgroundColor: '#0f3460',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    backgroundColor: '#00d4ff',
    height: '100%',
  },
  progressText: {
    fontSize: 12,
    color: '#aaa',
    textAlign: 'right',
  },
  rewardContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 12,
  },
  rewardText: {
    fontSize: 14,
    color: '#00d4ff',
    fontWeight: 'bold',
  },
  claimButton: {
    backgroundColor: '#00d4ff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#555',
  },
  claimedButton: {
    backgroundColor: '#4CAF50',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
