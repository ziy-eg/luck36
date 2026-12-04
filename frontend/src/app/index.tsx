import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  Platform,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import i18nInstance from '../i18n/config';

const API_BASE_URL = 'http://27.51.4.24:3000/api';

export default function GameScreen() {
  const { t, i18n } = useTranslation();
  const [balance, setBalance] = useState(0);
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [wager, setWager] = useState('100');
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);
  const [initialized, setInitialized] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [errorTitle, setErrorTitle] = useState('');
  const [showComingSoonModal, setShowComingSoonModal] = useState(false);

  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = async () => {
    try {
      const response = await axios.post(`${API_BASE_URL}/init/test-user`);
      const { userId, initialBalance } = response.data;
      await AsyncStorage.setItem('userId', userId);
      setBalance(initialBalance);
      setInitialized(true);
      setSuccessMessage(t('auth.testUserCreated', { amount: initialBalance }));
      setShowSuccessModal(true);
    } catch (error: any) {
      Alert.alert(t('auth.error'), error.response?.data?.message || error.message);
    }
  };

  const toggleNumber = (num: number) => {
    if (selectedNumbers.includes(num)) {
      setSelectedNumbers(selectedNumbers.filter(n => n !== num));
    } else if (selectedNumbers.length < 5) {
      setSelectedNumbers([...selectedNumbers, num].sort((a, b) => a - b));
    } else {
      setErrorTitle('⚠️ LIMIT REACHED');
      setErrorMessage(t('game.maxWager'));
      setShowErrorModal(true);
    }
  };

  const changeLanguage = (lang: string) => {
    i18nInstance.changeLanguage(lang);
  };

  const playGame = async () => {
    if (selectedNumbers.length === 0) {
      setErrorTitle('❌ NO NUMBERS');
      setErrorMessage(t('game.selectNumbers_error'));
      setShowErrorModal(true);
      return;
    }

    const wagerAmount = parseInt(wager);
    if (wagerAmount < 10) {
      setErrorTitle('💰 MINIMUM WAGER');
      setErrorMessage(t('game.minWager'));
      setShowErrorModal(true);
      return;
    }

    if (wagerAmount > balance) {
      setErrorTitle('💸 BROKE!');
      setErrorMessage(t('game.insufficientBalance'));
      setShowErrorModal(true);
      return;
    }

    setLoading(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await axios.post(
        `${API_BASE_URL}/game/play`,
        {
          selectedNumbers,
          wagerAmount,
          gameMode: 'classic',
          paymentMethod: 'tokens',
        },
        { headers: { 'x-user-id': userId } }
      );

      const result = response.data;
      setLastResult(result);
      setBalance(result.newBalance);
      setSelectedNumbers([]);

      const resultText =
        result.result === 'win'
          ? t('game.win', { payout: result.payout })
          : result.result === 'tie'
          ? t('game.tie')
          : t('game.loss', { amount: wagerAmount });

      setResultMessage(resultText);
      setShowResultModal(true);
    } catch (error: any) {
      Alert.alert(t('auth.error'), error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!initialized) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#d4af37" />
          <Text style={styles.loadingText}>{t('game.initializing')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
      {/* Language Toggle */}
      <View style={styles.languageBar}>
        <TouchableOpacity
          style={[
            styles.langButton,
            i18n.language === 'en' && styles.langButtonActive,
          ]}
          onPress={() => changeLanguage('en')}
        >
          <Text style={styles.langButtonText}>EN</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.langButton,
            i18n.language === 'vi' && styles.langButtonActive,
          ]}
          onPress={() => changeLanguage('vi')}
        >
          <Text style={styles.langButtonText}>VI</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>{t('game.title')}</Text>
      <Text style={styles.balance}>
        {t('game.balance', { amount: balance.toLocaleString() })}
      </Text>

      <Text style={styles.label}>{t('game.selectNumbers')}</Text>
      <View style={styles.grid}>
        {Array.from({ length: 36 }, (_, i) => i + 1).map(num => (
          <TouchableOpacity
            key={num}
            style={[
              styles.numberButton,
              selectedNumbers.includes(num) && styles.numberButtonSelected,
            ]}
            onPress={() => toggleNumber(num)}
            disabled={loading}
          >
            <Text
              style={[
                styles.numberText,
                selectedNumbers.includes(num) && styles.numberTextSelected,
              ]}
            >
              {num}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {selectedNumbers.length > 0 && (
        <View style={styles.selectedBox}>
          <Text style={styles.selectedLabel}>
            {t('game.selected', { numbers: selectedNumbers.join(', ') })}
          </Text>
        </View>
      )}

      <Text style={styles.label}>{t('game.wagerAmount')}</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter amount (min 10)"
        keyboardType="number-pad"
        value={wager}
        onChangeText={setWager}
        editable={!loading}
        placeholderTextColor="#6c757d"
      />

      <TouchableOpacity
        style={[
          styles.playButton,
          (loading || selectedNumbers.length === 0) && styles.buttonDisabled,
        ]}
        onPress={playGame}
        disabled={loading || selectedNumbers.length === 0}
      >
        {loading ? (
          <ActivityIndicator color="#1a1a2e" />
        ) : (
          <Text style={styles.playButtonText}>{t('game.draw')}</Text>
        )}
      </TouchableOpacity>

      {lastResult && (
        <View
          style={[
            styles.resultBox,
            lastResult.result === 'win' && styles.resultBoxWin,
            lastResult.result === 'tie' && styles.resultBoxTie,
            lastResult.result === 'loss' && styles.resultBoxLoss,
          ]}
        >
          <Text
            style={[
              styles.resultTitle,
              lastResult.result === 'win' && styles.resultTitleWin,
              lastResult.result === 'tie' && styles.resultTitleTie,
              lastResult.result === 'loss' && styles.resultTitleLoss,
            ]}
          >
            {t('game.lastResult')}
          </Text>
          <Text style={styles.resultText}>
            {t('game.winning', { numbers: lastResult.winningNumbers.join(', ') })}
          </Text>
          <Text style={styles.resultText}>
            {t('game.matched', { count: lastResult.matchedNumbers.length })}
          </Text>
          <Text
            style={[
              styles.resultText,
              { fontSize: 18, fontWeight: 'bold', marginTop: 10 },
              lastResult.result === 'win' && styles.resultMessageWin,
              lastResult.result === 'tie' && styles.resultMessageTie,
              lastResult.result === 'loss' && styles.resultMessageLoss,
            ]}
          >
            {lastResult.result === 'win'
              ? t('game.win', { payout: lastResult.payout })
              : lastResult.result === 'tie'
              ? t('game.tie')
              : t('game.loss', { amount: lastResult.wagerAmount })}
          </Text>
        </View>
      )}

      <TouchableOpacity style={styles.resetButton} onPress={initializeGame}>
        <Text style={styles.resetButtonText}>{t('game.createTestUser')}</Text>
      </TouchableOpacity>
      </ScrollView>

      {/* Error Modal */}
      <Modal
        visible={showErrorModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowErrorModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.errorModalContent]}>
            <Text style={styles.errorEmoji}>🚨</Text>
            <Text style={styles.errorTitle}>{errorTitle}</Text>
            <Text style={styles.errorMessage}>{errorMessage}</Text>

            <View style={styles.errorButtonContainer}>
              {errorTitle.includes('BROKE') && (
                <TouchableOpacity
                  style={[styles.errorButton, styles.buyButton]}
                  onPress={() => {
                    setShowErrorModal(false);
                    setShowComingSoonModal(true);
                  }}
                >
                  <Text style={styles.buyButtonText}>💎 BUY TOKENS</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.errorButton}
                onPress={() => setShowErrorModal(false)}
              >
                <Text style={styles.errorButtonText}>
                  {errorTitle.includes('BROKE') ? 'LATER' : 'TRY AGAIN'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Coming Soon Modal */}
      <Modal
        visible={showComingSoonModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowComingSoonModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.comingSoonModalContent]}>
            <Text style={styles.comingSoonEmoji}>🎊✨🎊</Text>
            <Text style={styles.comingSoonTitle}>💎 COMING SOON! 💎</Text>
            <Text style={styles.comingSoonMessage}>The Token Store is launching soon!</Text>

            <View style={styles.comingSoonFeatures}>
              <Text style={styles.featureText}>✨ Buy Token Packs</Text>
              <Text style={styles.featureText}>🎁 Special Deals</Text>
              <Text style={styles.featureText}>🌟 VIP Subscriptions</Text>
              <Text style={styles.featureText}>🎲 Draw Passes</Text>
            </View>

            <Text style={styles.tipText}>💡 For now: Create a new test user to get more tokens!</Text>

            <TouchableOpacity
              style={styles.comingSoonButton}
              onPress={() => setShowComingSoonModal(false)}
            >
              <Text style={styles.comingSoonButtonText}>GOT IT!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.successModalContent]}>
            <Text style={styles.successEmoji}>💰✨🎲✨💰</Text>
            <Text style={styles.successTitle}>🌟 WELCOME TO LUCK36! 🌟</Text>
            <Text style={styles.successSubtitle}>Ready to get lucky?</Text>
            <Text style={styles.successMessage}>{successMessage}</Text>
            <View style={styles.successStats}>
              <Text style={styles.statText}>✅ Account Created</Text>
              <Text style={styles.statText}>✅ Loaded with Tokens</Text>
              <Text style={styles.statText}>✅ Ready to Play!</Text>
            </View>
            <TouchableOpacity
              style={styles.successButton}
              onPress={() => setShowSuccessModal(false)}
            >
              <Text style={styles.successButtonText}>🎮 START PLAYING</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Result Modal */}
      <Modal
        visible={showResultModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowResultModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              lastResult?.result === 'win' && styles.modalWin,
              lastResult?.result === 'tie' && styles.modalTie,
              lastResult?.result === 'loss' && styles.modalLoss,
            ]}
          >
            {/* Celebratory header */}
            <Text style={styles.modalEmoji}>
              {lastResult?.result === 'win'
                ? '🎉🎊🎉'
                : lastResult?.result === 'tie'
                ? '😐🔄😐'
                : '😞💔😞'}
            </Text>

            <Text
              style={[
                styles.modalTitle,
                lastResult?.result === 'win' && styles.modalTitleWin,
                lastResult?.result === 'tie' && styles.modalTitleTie,
                lastResult?.result === 'loss' && styles.modalTitleLoss,
              ]}
            >
              {lastResult?.result === 'win'
                ? '🌟 JACKPOT! 🌟'
                : lastResult?.result === 'tie'
                ? '⚖️ PERFECT BALANCE ⚖️'
                : '💀 UNLUCKY! 💀'}
            </Text>

            <Text
              style={[
                styles.modalMessage,
                lastResult?.result === 'win' && styles.modalMessageWin,
                lastResult?.result === 'tie' && styles.modalMessageTie,
                lastResult?.result === 'loss' && styles.modalMessageLoss,
              ]}
            >
              {resultMessage}
            </Text>
            <TouchableOpacity
              style={[
                styles.modalButton,
                lastResult?.result === 'win' && styles.modalButtonWin,
                lastResult?.result === 'tie' && styles.modalButtonTie,
                lastResult?.result === 'loss' && styles.modalButtonLoss,
              ]}
              onPress={() => setShowResultModal(false)}
            >
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', marginTop: Platform.OS === 'ios' ? 0 : 25 },
  content: { padding: 20, paddingBottom: 40 },
  languageBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginBottom: 15,
  },
  langButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#495057',
    borderRadius: 6,
  },
  langButtonActive: {
    backgroundColor: '#d4af37',
  },
  langButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  loadingText: {
    color: '#d4af37',
    fontSize: 16,
    marginTop: 10,
    textAlign: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#d4af37',
    marginBottom: 10,
    textAlign: 'center',
  },
  balance: {
    fontSize: 20,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 10,
    marginTop: 15,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  numberButton: {
    width: '18%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#16213e',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#495057',
    marginBottom: 10,
  },
  numberButtonSelected: {
    backgroundColor: '#d4af37',
    borderColor: '#d4af37',
  },
  numberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  numberTextSelected: {
    color: '#1a1a2e',
  },
  selectedBox: {
    backgroundColor: '#16213e',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#d4af37',
  },
  selectedLabel: {
    color: '#d4af37',
    fontSize: 14,
  },
  input: {
    backgroundColor: '#16213e',
    color: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#495057',
  },
  playButton: {
    backgroundColor: '#d4af37',
    paddingVertical: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  playButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a2e',
    textAlign: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  resultBox: {
    backgroundColor: '#16213e',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#2ecc71',
  },
  resultBoxWin: {
    borderLeftColor: '#2ecc71',
  },
  resultBoxTie: {
    borderLeftColor: '#ffd700',
  },
  resultBoxLoss: {
    borderLeftColor: '#e74c3c',
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2ecc71',
    marginBottom: 10,
  },
  resultTitleWin: {
    color: '#2ecc71',
  },
  resultTitleTie: {
    color: '#ffd700',
  },
  resultTitleLoss: {
    color: '#e74c3c',
  },
  resultText: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 5,
  },
  resultMessageWin: {
    color: '#2ecc71',
  },
  resultMessageTie: {
    color: '#ffd700',
  },
  resultMessageLoss: {
    color: '#e74c3c',
  },
  resetButton: {
    backgroundColor: '#495057',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  resetButtonText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContent: {
    padding: 25,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 280,
    backgroundColor: '#16213e',
    borderWidth: 2,
    borderColor: '#495057',
  },
  modalWin: {
    backgroundColor: '#1a3a1a',
    borderColor: '#2ecc71',
  },
  modalTie: {
    backgroundColor: '#3a3a1a',
    borderColor: '#ffd700',
  },
  modalLoss: {
    backgroundColor: '#3a1a1a',
    borderColor: '#e74c3c',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#d4af37',
  },
  modalTitleWin: {
    color: '#2ecc71',
  },
  modalTitleTie: {
    color: '#ffd700',
  },
  modalTitleLoss: {
    color: '#e74c3c',
  },
  modalEmoji: {
    fontSize: 40,
    textAlign: 'center',
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '600',
  },
  modalMessageWin: {
    color: '#2ecc71',
    fontSize: 20,
  },
  modalMessageTie: {
    color: '#ffd700',
    fontSize: 20,
  },
  modalMessageLoss: {
    color: '#e74c3c',
    fontSize: 20,
  },
  modalButton: {
    backgroundColor: '#495057',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  modalButtonWin: {
    backgroundColor: '#2ecc71',
  },
  modalButtonTie: {
    backgroundColor: '#ffd700',
  },
  modalButtonLoss: {
    backgroundColor: '#e74c3c',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  successModalContent: {
    backgroundColor: '#1a3a1a',
    borderColor: '#2ecc71',
    minWidth: 300,
  },
  successEmoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 15,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2ecc71',
    textAlign: 'center',
    marginBottom: 5,
  },
  successSubtitle: {
    fontSize: 14,
    color: '#d4af37',
    textAlign: 'center',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  successMessage: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '600',
  },
  successStats: {
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#2ecc71',
  },
  statText: {
    fontSize: 13,
    color: '#2ecc71',
    marginVertical: 4,
    fontWeight: '600',
  },
  successButton: {
    backgroundColor: '#2ecc71',
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#d4af37',
  },
  successButtonText: {
    color: '#1a1a2e',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  errorModalContent: {
    backgroundColor: '#3a1a1a',
    borderColor: '#e74c3c',
    minWidth: 280,
  },
  errorEmoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 15,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e74c3c',
    textAlign: 'center',
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 15,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  errorButtonContainer: {
    gap: 10,
  },
  errorButton: {
    backgroundColor: '#e74c3c',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#c0392b',
  },
  errorButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buyButton: {
    backgroundColor: '#d4af37',
    borderColor: '#b8941e',
  },
  buyButtonText: {
    color: '#1a1a2e',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  comingSoonModalContent: {
    backgroundColor: '#1a3a3a',
    borderColor: '#d4af37',
    minWidth: 300,
  },
  comingSoonEmoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 15,
  },
  comingSoonTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#d4af37',
    textAlign: 'center',
    marginBottom: 5,
  },
  comingSoonMessage: {
    fontSize: 15,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 15,
  },
  comingSoonFeatures: {
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#d4af37',
  },
  featureText: {
    fontSize: 13,
    color: '#d4af37',
    marginVertical: 4,
    fontWeight: '600',
  },
  tipText: {
    fontSize: 13,
    color: '#2ecc71',
    textAlign: 'center',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  comingSoonButton: {
    backgroundColor: '#d4af37',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#b8941e',
  },
  comingSoonButtonText: {
    color: '#1a1a2e',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
