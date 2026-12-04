import React, { useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../theme/colors';
import { useGameStore } from '../services/store';
import { apiClient } from '../services/api';

export default function LobbyScreen() {
  const { t } = useTranslation();
  const balance = useGameStore(state => state.balance);
  const setBalance = useGameStore(state => state.setBalance);

  useEffect(() => {
    loadTokenomics();
  }, []);

  const loadTokenomics = async () => {
    try {
      const data = await apiClient.getTokenomicsStats();
      setBalance(data.userBalance);
    } catch (error) {
      console.error('Error loading tokenomics:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <Text style={styles.title}>{t('lobby.welcome')}</Text>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>{t('lobby.balance')}</Text>
          <Text style={styles.balanceAmount}>{balance.toLocaleString()}</Text>
          <Text style={styles.balanceUnit}>{t('lobby.luckTokens')}</Text>
        </View>

        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionButtonText}>{t('lobby.playNow')}</Text>
        </TouchableOpacity>

        <View style={styles.optionsGrid}>
          <TouchableOpacity style={styles.optionCard}>
            <Text style={styles.optionTitle}>{t('lobby.dailyBonus')}</Text>
            <Text style={styles.optionAction}>{t('lobby.claimNow')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionCard}>
            <Text style={styles.optionTitle}>{t('lobby.watchAd')}</Text>
            <Text style={styles.optionAction}>{t('common.ok')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionCard}>
            <Text style={styles.optionTitle}>{t('lobby.store')}</Text>
            <Text style={styles.optionAction}>{t('common.ok')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionCard}>
            <Text style={styles.optionTitle}>{t('lobby.vipClub')}</Text>
            <Text style={styles.optionAction}>{t('common.ok')}</Text>
          </TouchableOpacity>
        </View>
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
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.accent.gold,
    marginBottom: 24,
  },
  balanceCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    padding: 24,
    borderWidth: 2,
    borderColor: colors.accent.gold,
    marginBottom: 24,
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 42,
    fontWeight: '800',
    color: colors.accent.gold,
    marginBottom: 4,
  },
  balanceUnit: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  actionButton: {
    backgroundColor: colors.accent.gold,
    borderRadius: 12,
    paddingVertical: 16,
    marginBottom: 24,
  },
  actionButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.background.primary,
    textAlign: 'center',
  },
  optionsGrid: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionCard: {
    width: '48%',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.accent.gold,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 8,
  },
  optionAction: {
    fontSize: 12,
    color: colors.accent.gold,
    fontWeight: '600',
  },
});
