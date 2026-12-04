import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../theme/colors';

export default function LedgerScreen() {
  const { t } = useTranslation();
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{t('ledger.transactionHistory')}</Text>
      <Text style={styles.placeholder}>Ledger Screen - To Be Implemented</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: { fontSize: 24, fontWeight: '700', color: colors.accent.gold, marginBottom: 16 },
  placeholder: { fontSize: 16, color: colors.text.secondary },
});
