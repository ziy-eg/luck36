import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors } from '../theme/colors';
import { apiClient } from '../services/api';
import { useGameStore } from '../services/store';

type RootStackParamList = {
  Auth: undefined;
  MainApp: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Auth'>;

export default function AuthScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const setIsAuthenticated = useGameStore(state => state.setIsAuthenticated);
  const setUser = useGameStore(state => state.setUser);
  const setError = useGameStore(state => state.setError);
  const [isLoading, setIsLoading] = useState(false);

  const handleGuestMode = async () => {
    setIsLoading(true);
    try {
      await apiClient.signInGuest();
      setUser({
        id: '',
        preferredLanguage: t('common.appName') === 'LUCK36' ? 'en' : 'vi',
        isGuest: true,
        createdAt: Date.now()
      } as any);
      setIsAuthenticated(true);
      navigation.replace('MainApp' as never);
    } catch (error: any) {
      setError(error.message || t('errors.unknownError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    // TODO: Implement Apple Sign-in with expo-auth-session
    console.log('Apple Sign-in - to be implemented');
  };

  const handleGoogleSignIn = async () => {
    // TODO: Implement Google Sign-in with expo-auth-session
    console.log('Google Sign-in - to be implemented');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <Text style={styles.appName}>{t('common.appName')}</Text>
        <Text style={styles.subtitle}>{t('auth.signIn')}</Text>

        <View style={styles.authButtonsContainer}>
          <TouchableOpacity
            style={styles.authButton}
            onPress={handleAppleSignIn}
            disabled={isLoading}
          >
            <Text style={styles.authButtonText}>🍎 {t('auth.signInWithApple')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.authButton}
            onPress={handleGoogleSignIn}
            disabled={isLoading}
          >
            <Text style={styles.authButtonText}>🔍 {t('auth.signInWithGoogle')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.guestButton, isLoading && { opacity: 0.6 }]}
            onPress={handleGuestMode}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.accent.gold} />
            ) : (
              <Text style={styles.guestButtonText}>{t('auth.guestMode')}</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.disclaimer}>{t('disclaimer.entertainmentOnly')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appName: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.accent.gold,
    marginBottom: 16,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 32,
  },
  authButtonsContainer: {
    width: '100%',
    gap: 12,
    marginBottom: 32,
  },
  authButton: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 1.5,
    borderColor: colors.accent.gold,
  },
  authButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    textAlign: 'center',
  },
  guestButton: {
    backgroundColor: colors.accent.gold,
    borderRadius: 12,
    paddingVertical: 16,
  },
  guestButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.background.primary,
    textAlign: 'center',
  },
  disclaimer: {
    fontSize: 12,
    color: colors.text.tertiary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
