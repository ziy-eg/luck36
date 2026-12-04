import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

interface ApiError {
  code: string;
  message: string;
  details?: any;
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    // Request interceptor - add auth token
    this.client.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - handle errors
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Clear auth and redirect to login
          await AsyncStorage.removeItem('authToken');
          await AsyncStorage.removeItem('userId');
        }
        return Promise.reject(this.formatError(error));
      }
    );
  }

  private formatError(error: any): ApiError {
    if (error.response?.data?.message) {
      return {
        code: error.response.data.code || 'UNKNOWN_ERROR',
        message: error.response.data.message,
        details: error.response.data.details
      };
    }

    if (error.message === 'Network Error') {
      return {
        code: 'NETWORK_ERROR',
        message: 'Network connection error. Please check your connection.'
      };
    }

    return {
      code: 'UNKNOWN_ERROR',
      message: error.message || 'An unknown error occurred'
    };
  }

  // Auth Endpoints
  async verifyAge(dateOfBirth: string): Promise<{ verified: boolean }> {
    const response = await this.client.post('/auth/verify-age', { dateOfBirth });
    return response.data;
  }

  async signInWithApple(identityToken: string): Promise<{ token: string; userId: string }> {
    const response = await this.client.post('/auth/apple', { identityToken });
    if (response.data.token) {
      await AsyncStorage.setItem('authToken', response.data.token);
      await AsyncStorage.setItem('userId', response.data.userId);
    }
    return response.data;
  }

  async signInWithGoogle(idToken: string): Promise<{ token: string; userId: string }> {
    const response = await this.client.post('/auth/google', { idToken });
    if (response.data.token) {
      await AsyncStorage.setItem('authToken', response.data.token);
      await AsyncStorage.setItem('userId', response.data.userId);
    }
    return response.data;
  }

  async signInGuest(): Promise<{ token: string; userId: string }> {
    const response = await this.client.post('/auth/guest');
    if (response.data.token) {
      await AsyncStorage.setItem('authToken', response.data.token);
      await AsyncStorage.setItem('userId', response.data.userId);
    }
    return response.data;
  }

  async deleteAccount(): Promise<{ success: boolean }> {
    const response = await this.client.post('/auth/delete-account');
    if (response.data.success) {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userId');
    }
    return response.data;
  }

  // Tokenomics Endpoints
  async getTokenomicsStats(): Promise<{
    maxSupply: number;
    circulatingSupply: number;
    rewardPool: number;
    storePool: number;
    burnedSupply: number;
    userBalance: number;
  }> {
    const response = await this.client.get('/tokenomics/stats');
    return response.data;
  }

  // Daily Claims
  async claimDailyBonus(): Promise<{ amount: number; nextClaimTime: number }> {
    const response = await this.client.post('/tokens/daily-claim');
    return response.data;
  }

  // Game Endpoints
  async playGame(params: {
    selectedNumbers: number[];
    wagerAmount: number;
    gameMode: 'classic' | 'quick';
    paymentMethod: 'tokens' | 'drawpass';
  }): Promise<{
    roundId: string;
    winningNumbers: number[];
    payout: number;
    newBalance: number;
    result: 'win' | 'loss' | 'tie';
  }> {
    const response = await this.client.post('/game/play', params);
    return response.data;
  }

  // Draw Pass Endpoints
  async getDrawPassBalance(): Promise<{ balance: number }> {
    const response = await this.client.get('/drawpass/balance');
    return response.data;
  }

  // IAP Endpoints
  async verifyReceipt(params: {
    transactionId: string;
    receiptData: string;
    productId: string;
    platform: 'ios' | 'android';
  }): Promise<{ verified: boolean; creditsApplied: number }> {
    const response = await this.client.post('/iap/verify-receipt', params);
    return response.data;
  }

  // Ledger Endpoints
  async getUserLedger(limit: number = 50, offset: number = 0): Promise<{
    transactions: Array<{
      id: string;
      type: string;
      amount: number;
      timestamp: number;
      hash: string;
      verified: boolean;
    }>;
    totalCount: number;
  }> {
    const response = await this.client.get('/user/ledger', {
      params: { limit, offset }
    });
    return response.data;
  }

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    const response = await this.client.get('/health');
    return response.data;
  }
}

export const apiClient = new ApiClient();
