import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id: string;
  email?: string;
  dateOfBirth?: string;
  preferredLanguage: 'en' | 'vi';
  isGuest: boolean;
  createdAt: number;
}

interface GameState {
  user: User | null;
  balance: number;
  drawPassBalance: number;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  language: 'en' | 'vi';
  tokenomicsData: {
    maxSupply: number;
    circulatingSupply: number;
    rewardPool: number;
    storePool: number;
    burnedSupply: number;
  } | null;
  lastDailyClaimTime: number | null;
  vipStatus: {
    isVip: boolean;
    type: 'monthly' | 'lifetime' | null;
    expiresAt: number | null;
  };
  adsDisabled: boolean;
}

interface GameActions {
  setUser: (user: User | null) => void;
  setBalance: (balance: number) => void;
  setDrawPassBalance: (balance: number) => void;
  setIsAuthenticated: (authenticated: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setLanguage: (language: 'en' | 'vi') => void;
  setTokenomicsData: (data: GameState['tokenomicsData']) => void;
  setLastDailyClaimTime: (time: number | null) => void;
  setVipStatus: (status: GameState['vipStatus']) => void;
  setAdsDisabled: (disabled: boolean) => void;
  updateBalance: (amount: number) => void;
  updateDrawPassBalance: (amount: number) => void;
  logout: () => void;
  reset: () => void;
  hydrate: () => Promise<void>;
}

const initialState: GameState = {
  user: null,
  balance: 0,
  drawPassBalance: 0,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  language: 'en',
  tokenomicsData: null,
  lastDailyClaimTime: null,
  vipStatus: {
    isVip: false,
    type: null,
    expiresAt: null
  },
  adsDisabled: false
};

export const useGameStore = create<GameState & GameActions>((set) => ({
  ...initialState,

  setUser: (user) => set({ user }),
  setBalance: (balance) => set({ balance }),
  setDrawPassBalance: (balance) => set({ drawPassBalance: balance }),
  setIsAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setLanguage: (language) => set({ language }),
  setTokenomicsData: (data) => set({ tokenomicsData: data }),
  setLastDailyClaimTime: (time) => set({ lastDailyClaimTime: time }),
  setVipStatus: (status) => set({ vipStatus: status }),
  setAdsDisabled: (disabled) => set({ adsDisabled: disabled }),

  updateBalance: (amount) =>
    set((state) => ({
      balance: Math.max(0, state.balance + amount)
    })),

  updateDrawPassBalance: (amount) =>
    set((state) => ({
      drawPassBalance: Math.max(0, state.drawPassBalance + amount)
    })),

  logout: () => {
    AsyncStorage.removeItem('authToken');
    AsyncStorage.removeItem('userId');
    set(initialState);
  },

  reset: () => set(initialState),

  hydrate: async () => {
    try {
      const authToken = await AsyncStorage.getItem('authToken');
      const userId = await AsyncStorage.getItem('userId');
      const language = await AsyncStorage.getItem('preferredLanguage');

      if (authToken && userId) {
        set({
          isAuthenticated: true,
          language: (language as 'en' | 'vi') || 'en'
        });
      }
    } catch (error) {
      console.error('Error hydrating store:', error);
    }
  }
}));
