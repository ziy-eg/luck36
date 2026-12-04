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
} from 'react-native';
import gameService, { GameResult } from '../services/gameService';

export default function GameScreen() {
  const [balance, setBalance] = useState(0);
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [wager, setWager] = useState('100');
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<GameResult | null>(null);
  const [initialized, setInitialized] = useState(false);

  // Initialize on load
  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = async () => {
    try {
      const { initialBalance } = await gameService.initTestUser();
      setBalance(initialBalance);
      setInitialized(true);
      Alert.alert('Success', `Test user created with ${initialBalance} LUCK tokens!`);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  // Toggle number selection
  const toggleNumber = (num: number) => {
    if (selectedNumbers.includes(num)) {
      setSelectedNumbers(selectedNumbers.filter(n => n !== num));
    } else if (selectedNumbers.length < 5) {
      setSelectedNumbers([...selectedNumbers, num].sort((a, b) => a - b));
    } else {
      Alert.alert('Limit', 'You can select maximum 5 numbers');
    }
  };

  // Play game
  const playGame = async () => {
    if (selectedNumbers.length === 0) {
      Alert.alert('Error', 'Please select at least 1 number');
      return;
    }

    const wagerAmount = parseInt(wager);
    if (wagerAmount < 10) {
      Alert.alert('Error', 'Minimum wager is 10 LUCK');
      return;
    }

    if (wagerAmount > balance) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    setLoading(true);
    try {
      const result = await gameService.playGame(selectedNumbers, wagerAmount);
      setLastResult(result);
      setBalance(result.newBalance);
      setSelectedNumbers([]);

      // Show result
      const resultText =
        result.result === 'win'
          ? `🎉 You won! ${result.payout} LUCK!`
          : result.result === 'tie'
          ? `😐 Tie! Break even.`
          : `😞 You lost ${wagerAmount} LUCK.`;

      Alert.alert('Game Result', resultText);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!initialized) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#d4af37" />
        <Text style={styles.loadingText}>Initializing...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <Text style={styles.title}>🎮 LUCK36 Game</Text>
      <Text style={styles.balance}>Balance: {balance.toLocaleString()} LUCK</Text>

      {/* Number Grid */}
      <Text style={styles.label}>Select 1-5 Numbers:</Text>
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

      {/* Selected Numbers */}
      {selectedNumbers.length > 0 && (
        <View style={styles.selectedBox}>
          <Text style={styles.selectedLabel}>Selected: {selectedNumbers.join(', ')}</Text>
        </View>
      )}

      {/* Wager Input */}
      <Text style={styles.label}>Wager Amount:</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter amount (min 10)"
        keyboardType="number-pad"
        value={wager}
        onChangeText={setWager}
        editable={!loading}
        placeholderTextColor="#6c757d"
      />

      {/* Play Button */}
      <TouchableOpacity
        style={[styles.playButton, (loading || selectedNumbers.length === 0) && styles.buttonDisabled]}
        onPress={playGame}
        disabled={loading || selectedNumbers.length === 0}
      >
        {loading ? (
          <ActivityIndicator color="#1a1a2e" />
        ) : (
          <Text style={styles.playButtonText}>🎲 DRAW</Text>
        )}
      </TouchableOpacity>

      {/* Last Result */}
      {lastResult && (
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>Last Game Result:</Text>
          <Text style={styles.resultText}>
            Winning Numbers: {lastResult.winningNumbers.join(', ')}
          </Text>
          <Text style={styles.resultText}>
            Matched: {lastResult.matchedNumbers.length} ({lastResult.matchedNumbers.join(', ') || 'none'})
          </Text>
          <Text style={[styles.resultText, { fontSize: 18, fontWeight: 'bold', marginTop: 10 }]}>
            {lastResult.result === 'win'
              ? `✅ WIN: +${lastResult.payout} LUCK`
              : lastResult.result === 'tie'
              ? '➖ TIE: 0 LUCK'
              : `❌ LOSS: -${lastResult.wagerAmount} LUCK`}
          </Text>
        </View>
      )}

      {/* Reset Button */}
      <TouchableOpacity style={styles.resetButton} onPress={initializeGame}>
        <Text style={styles.resetButtonText}>Create New Test User</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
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
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2ecc71',
    marginBottom: 10,
  },
  resultText: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 5,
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
});
