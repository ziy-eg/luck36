import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://localhost:3000/api';

export interface GameResult {
  roundId: string;
  winningNumbers: number[];
  selectedNumbers: number[];
  matchedNumbers: number[];
  payout: number;
  newBalance: number;
  result: 'win' | 'loss' | 'tie';
  multiplier: number;
  transactionHash: string;
  timestamp: number;
}

class GameService {
  async initTestUser() {
    try {
      const response = await axios.post(`${API_BASE_URL}/init/test-user`);
      const { userId, initialBalance } = response.data;

      // Save userId for future requests
      await AsyncStorage.setItem('userId', userId);
      await AsyncStorage.setItem('userBalance', initialBalance.toString());

      return { userId, initialBalance };
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to initialize test user');
    }
  }

  async playGame(selectedNumbers: number[], wagerAmount: number): Promise<GameResult> {
    try {
      const userId = await AsyncStorage.getItem('userId');

      if (!userId) {
        throw new Error('No user ID. Please initialize test user first.');
      }

      const response = await axios.post(
        `${API_BASE_URL}/game/play`,
        {
          selectedNumbers,
          wagerAmount,
          gameMode: 'classic',
          paymentMethod: 'tokens',
        },
        {
          headers: { 'x-user-id': userId }
        }
      );

      // Update local balance
      await AsyncStorage.setItem('userBalance', response.data.newBalance.toString());

      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Game error occurred');
    }
  }

  async getStats() {
    try {
      const userId = await AsyncStorage.getItem('userId');

      if (!userId) {
        return { totalGames: 0, wins: 0, losses: 0, ties: 0, winRate: '0%' };
      }

      const response = await axios.get(
        `${API_BASE_URL}/game/stats`,
        {
          headers: { 'x-user-id': userId }
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Stats error:', error);
      return { totalGames: 0, wins: 0, losses: 0, ties: 0, winRate: '0%' };
    }
  }

  async getBalance(): Promise<number> {
    const balance = await AsyncStorage.getItem('userBalance');
    return balance ? parseInt(balance) : 0;
  }

  async clearTestData() {
    await AsyncStorage.removeItem('userId');
    await AsyncStorage.removeItem('userBalance');
  }
}

export default new GameService();
