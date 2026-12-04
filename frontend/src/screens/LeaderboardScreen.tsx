import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

const API_BASE_URL = 'http://27.51.4.24:3000/api';

interface LeaderboardEntry {
  rank: number;
  name: string;
  earnings: number;
  games_played: number;
}

interface LeaderboardScreenProps {
  onClose: () => void;
}

export default function LeaderboardScreen({ onClose }: LeaderboardScreenProps) {
  const { t } = useTranslation();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/leaderboard/daily`);
      setLeaderboard(response.data.leaderboard);
      setDate(response.data.date);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.closeButton}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🏆 Daily Leaderboard</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* Date */}
      <Text style={styles.dateText}>📅 {date}</Text>

      {/* Leaderboard */}
      <ScrollView contentContainerStyle={styles.content}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#d4af37" />
            <Text style={styles.loadingText}>Loading leaderboard...</Text>
          </View>
        ) : leaderboard.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No games played yet today</Text>
          </View>
        ) : (
          leaderboard.map((entry) => (
            <View
              key={entry.rank}
              style={[
                styles.entryCard,
                entry.rank === 1 && styles.entryCardFirst,
                entry.rank === 2 && styles.entryCardSecond,
                entry.rank === 3 && styles.entryCardThird,
              ]}
            >
              <View style={styles.rankContainer}>
                <Text style={styles.rankMedal}>
                  {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : entry.rank}
                </Text>
              </View>

              <View style={styles.playerInfo}>
                <Text style={styles.playerName}>{entry.name}</Text>
                <Text style={styles.gamesPlayed}>
                  {entry.games_played} game{entry.games_played !== 1 ? 's' : ''} played
                </Text>
              </View>

              <View style={styles.earningsContainer}>
                <Text style={styles.earnings}>{entry.earnings.toLocaleString()}</Text>
                <Text style={styles.earningsLabel}>💰</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Refresh Button */}
      {!loading && (
        <TouchableOpacity style={styles.refreshButton} onPress={fetchLeaderboard}>
          <Text style={styles.refreshButtonText}>🔄 Refresh</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#495057',
  },
  closeButton: {
    fontSize: 24,
    color: '#d4af37',
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#d4af37',
  },
  dateText: {
    color: '#999',
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 8,
  },
  content: {
    padding: 16,
    paddingBottom: 80,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  loadingText: {
    color: '#fff',
    marginTop: 12,
    fontSize: 14,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  emptyText: {
    color: '#999',
    fontSize: 16,
  },
  entryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16213e',
    borderLeftWidth: 3,
    borderLeftColor: '#495057',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  entryCardFirst: {
    backgroundColor: '#1a3a1a',
    borderLeftColor: '#ffd700',
  },
  entryCardSecond: {
    backgroundColor: '#1a2a3a',
    borderLeftColor: '#c0c0c0',
  },
  entryCardThird: {
    backgroundColor: '#1a3a3a',
    borderLeftColor: '#cd7f32',
  },
  rankContainer: {
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankMedal: {
    fontSize: 28,
  },
  playerInfo: {
    flex: 1,
    marginLeft: 10,
  },
  playerName: {
    color: '#d4af37',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  gamesPlayed: {
    color: '#999',
    fontSize: 11,
  },
  earningsContainer: {
    alignItems: 'flex-end',
  },
  earnings: {
    color: '#2ecc71',
    fontSize: 16,
    fontWeight: 'bold',
  },
  earningsLabel: {
    fontSize: 14,
    marginTop: 2,
  },
  refreshButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#d4af37',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  refreshButtonText: {
    color: '#1a1a2e',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
