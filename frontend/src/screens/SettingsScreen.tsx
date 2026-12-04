import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../theme/colors';
import { useGameStore } from '../services/store';

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const logout = useGameStore(state => state.logout);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{t('settings.settings')}</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => i18n.changeLanguage(i18n.language === 'en' ? 'vi' : 'en')}
      >
        <Text style={styles.buttonText}>{t('settings.language')}: {i18n.language.toUpperCase()}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={logout}
      >
        <Text style={styles.buttonText}>{t('settings.logout')}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
    padding: 20,
  },
  title: { fontSize: 24, fontWeight: '700', color: colors.accent.gold, marginBottom: 24 },
  button: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.accent.gold,
  },
  buttonText: { fontSize: 16, fontWeight: '600', color: colors.text.primary },
});
