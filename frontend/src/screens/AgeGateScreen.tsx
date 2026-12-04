import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  DatePickerIOSBase,
  Modal,
  Platform,
  DatePickerAndroid,
  TimePickerAndroid
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTranslation } from 'react-i18next';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors } from '../theme/colors';
import { apiClient } from '../services/api';
import { useGameStore } from '../services/store';

type RootStackParamList = {
  AgeGate: undefined;
  Auth: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'AgeGate'>;

export default function AgeGateScreen({ navigation }: Props) {
  const { t, i18n } = useTranslation();
  const setIsAuthenticated = useGameStore(state => state.setIsAuthenticated);
  const setError = useGameStore(state => state.setError);
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState<'en' | 'vi'>(i18n.language as 'en' | 'vi');

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }

    if (selectedDate) {
      setDateOfBirth(selectedDate);
    }
  };

  const calculateAge = (birthDate: Date): number => {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  };

  const handleVerifyAge = async () => {
    if (!dateOfBirth) {
      setError(t('ageGate.selectDate'));
      return;
    }

    const age = calculateAge(dateOfBirth);
    if (age < 18) {
      setError(t('ageGate.underAge'));
      return;
    }

    setIsLoading(true);
    try {
      const dateString = dateOfBirth.toISOString().split('T')[0];
      await apiClient.verifyAge(dateString);

      // Store verified status
      setIsAuthenticated(false); // Still need to auth, but age gate passed
      navigation.replace('Auth' as never);
    } catch (error: any) {
      setError(error.message || t('errors.unknownError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleLanguageChange = async (lang: 'en' | 'vi') => {
    setLanguage(lang);
    await i18n.changeLanguage(lang);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.languageToggle}>
        <TouchableOpacity
          style={[
            styles.languageButton,
            language === 'en' && styles.languageButtonActive
          ]}
          onPress={() => handleLanguageChange('en')}
        >
          <Text
            style={[
              styles.languageButtonText,
              language === 'en' && styles.languageButtonTextActive
            ]}
          >
            EN
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.languageButton,
            language === 'vi' && styles.languageButtonActive
          ]}
          onPress={() => handleLanguageChange('vi')}
        >
          <Text
            style={[
              styles.languageButtonText,
              language === 'vi' && styles.languageButtonTextActive
            ]}
          >
            VI
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.appName}>{t('common.appName')}</Text>
        <Text style={styles.title}>{t('ageGate.title')}</Text>
        <Text style={styles.subtitle}>{t('ageGate.subtitle')}</Text>

        <View style={styles.datePickerContainer}>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateButtonText}>
              {dateOfBirth
                ? dateOfBirth.toLocaleDateString(language === 'vi' ? 'vi-VN' : 'en-US')
                : t('ageGate.selectDate')}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={dateOfBirth || new Date(2000, 0, 1)}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleDateChange}
              maximumDate={new Date()}
              minimumDate={new Date(1950, 0, 1)}
            />
          )}
        </View>

        <TouchableOpacity
          style={[styles.verifyButton, isLoading && styles.verifyButtonDisabled]}
          onPress={handleVerifyAge}
          disabled={isLoading}
        >
          <Text style={styles.verifyButtonText}>
            {isLoading ? t('common.loading') : t('ageGate.verify')}
          </Text>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>{t('ageGate.disclaimer')}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  languageToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
  },
  languageButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.text.secondary,
  },
  languageButtonActive: {
    backgroundColor: colors.accent.gold,
    borderColor: colors.accent.gold,
  },
  languageButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  languageButtonTextActive: {
    color: colors.background.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appName: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.accent.gold,
    marginBottom: 24,
    letterSpacing: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.text.secondary,
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 24,
  },
  datePickerContainer: {
    width: '100%',
    marginBottom: 32,
  },
  dateButton: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1.5,
    borderColor: colors.accent.gold,
  },
  dateButtonText: {
    fontSize: 16,
    color: colors.text.primary,
    textAlign: 'center',
    fontWeight: '500',
  },
  verifyButton: {
    backgroundColor: colors.accent.gold,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    minWidth: 200,
  },
  verifyButtonDisabled: {
    opacity: 0.6,
  },
  verifyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.background.primary,
    textAlign: 'center',
  },
  disclaimer: {
    fontSize: 12,
    color: colors.text.tertiary,
    marginTop: 24,
    textAlign: 'center',
    lineHeight: 18,
  },
});
