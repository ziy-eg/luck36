import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';

interface TokenPack {
  id: string;
  tokens: number;
  price: number;
  priceUSD: string;
  priceVND: string;
  bestValue?: boolean;
  discount?: number;
}

const TOKEN_PACKS: TokenPack[] = [
  {
    id: 'tier1',
    tokens: 1000,
    price: 0.99,
    priceUSD: '$0.99',
    priceVND: '25.000 VND',
  },
  {
    id: 'tier2',
    tokens: 5000,
    price: 4.99,
    priceUSD: '$4.99',
    priceVND: '125.000 VND',
    discount: 1,
  },
  {
    id: 'tier3',
    tokens: 10000,
    price: 9.99,
    priceUSD: '$9.99',
    priceVND: '250.000 VND',
    bestValue: true,
    discount: 17,
  },
  {
    id: 'tier4',
    tokens: 25000,
    price: 19.99,
    priceUSD: '$19.99',
    priceVND: '500.000 VND',
    discount: 20,
  },
  {
    id: 'tier5',
    tokens: 50000,
    price: 39.99,
    priceUSD: '$39.99',
    priceVND: '1.000.000 VND',
    discount: 20,
  },
];

interface StoreScreenProps {
  onClose: () => void;
  onPurchase?: (tokens: number) => void;
}

export default function StoreScreen({ onClose, onPurchase }: StoreScreenProps) {
  const { t, i18n } = useTranslation();
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [selectedPack, setSelectedPack] = useState<TokenPack | null>(null);

  const getPrice = (pack: TokenPack): string => {
    return i18n.language === 'vi' ? pack.priceVND : pack.priceUSD;
  };

  const handlePurchase = (pack: TokenPack) => {
    setSelectedPack(pack);
    setShowPurchaseModal(true);
  };

  const confirmPurchase = () => {
    if (selectedPack) {
      setShowPurchaseModal(false);
      Alert.alert(
        '💎 Purchase',
        `Coming Soon! RevenueCat integration launching soon.\n\nIn development: ${selectedPack.tokens.toLocaleString()} tokens for ${getPrice(selectedPack)}`
      );
      setSelectedPack(null);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.closeButton}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('store.title')}</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Disclaimer */}
        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimerText}>{t('store.disclaimer')}</Text>
        </View>

        {/* Token Packs */}
        <View style={styles.packsContainer}>
          {TOKEN_PACKS.map((pack) => (
            <View key={pack.id} style={styles.packWrapper}>
              {pack.bestValue && (
                <View style={styles.bestValueBadge}>
                  <Text style={styles.bestValueText}>⭐ {t('store.bestValue')}</Text>
                </View>
              )}
              {pack.discount && !pack.bestValue && (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>-{pack.discount}%</Text>
                </View>
              )}

              <View style={[styles.packCard, pack.bestValue && styles.packCardHighlight]}>
                <Text style={styles.tokenAmount}>{pack.tokens.toLocaleString()}</Text>
                <Text style={styles.tokenLabel}>{t('store.tokens')}</Text>

                <View style={styles.priceSection}>
                  <Text style={styles.price}>{getPrice(pack)}</Text>
                  <Text style={styles.pricePerToken}>
                    {((pack.tokens / pack.price) | 0).toLocaleString()} tokens/$
                  </Text>
                </View>

                <TouchableOpacity
                  style={[styles.buyButton, pack.bestValue && styles.buyButtonHighlight]}
                  onPress={() => handlePurchase(pack)}
                >
                  <Text
                    style={[
                      styles.buyButtonText,
                      pack.bestValue && styles.buyButtonTextHighlight,
                    ]}
                  >
                    {t('store.buyNow')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Restore Purchases Button */}
        <TouchableOpacity
          style={styles.restoreButton}
          onPress={() => Alert.alert('ℹ️ Restore Purchases', 'Coming Soon!')}
        >
          <Text style={styles.restoreButtonText}>{t('store.restorePurchases')}</Text>
        </TouchableOpacity>

        {/* Additional Info */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>{t('store.noValue')}</Text>
        </View>
      </ScrollView>

      {/* Purchase Confirmation Modal */}
      <Modal
        visible={showPurchaseModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPurchaseModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.purchaseModal}>
            <Text style={styles.purchaseTitle}>💎 Confirm Purchase</Text>
            {selectedPack && (
              <>
                <Text style={styles.purchaseDetails}>
                  {selectedPack.tokens.toLocaleString()} LUCK Tokens
                </Text>
                <Text style={styles.purchasePrice}>{getPrice(selectedPack)}</Text>

                <View style={styles.purchaseButtons}>
                  <TouchableOpacity
                    style={styles.purchaseCancelButton}
                    onPress={() => setShowPurchaseModal(false)}
                  >
                    <Text style={styles.purchaseCancelButtonText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.purchaseConfirmButton}
                    onPress={confirmPurchase}
                  >
                    <Text style={styles.purchaseConfirmButtonText}>Confirm</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#495057',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#d4af37',
  },
  closeButton: {
    fontSize: 24,
    color: '#d4af37',
    fontWeight: 'bold',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  disclaimerBox: {
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderLeftWidth: 4,
    borderLeftColor: '#d4af37',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  disclaimerText: {
    color: '#d4af37',
    fontSize: 12,
    fontWeight: '600',
  },
  packsContainer: {
    marginBottom: 20,
  },
  packWrapper: {
    marginBottom: 15,
    position: 'relative',
  },
  bestValueBadge: {
    position: 'absolute',
    top: -12,
    right: 10,
    backgroundColor: '#2ecc71',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    zIndex: 10,
  },
  bestValueText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 11,
  },
  discountBadge: {
    position: 'absolute',
    top: -12,
    right: 10,
    backgroundColor: '#e74c3c',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    zIndex: 10,
  },
  discountText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 11,
  },
  packCard: {
    backgroundColor: '#16213e',
    borderWidth: 2,
    borderColor: '#495057',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },
  packCardHighlight: {
    borderColor: '#2ecc71',
    backgroundColor: '#1a3a1a',
  },
  tokenAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#d4af37',
  },
  tokenLabel: {
    fontSize: 12,
    color: '#fff',
    marginBottom: 10,
  },
  priceSection: {
    alignItems: 'center',
    marginBottom: 12,
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2ecc71',
  },
  pricePerToken: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  buyButton: {
    backgroundColor: '#495057',
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 120,
  },
  buyButtonHighlight: {
    backgroundColor: '#2ecc71',
  },
  buyButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    textAlign: 'center',
  },
  buyButtonTextHighlight: {
    color: '#1a1a2e',
  },
  restoreButton: {
    backgroundColor: '#495057',
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#6c757d',
  },
  restoreButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 14,
  },
  infoBox: {
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    borderLeftWidth: 4,
    borderLeftColor: '#2ecc71',
    padding: 12,
    borderRadius: 8,
  },
  infoText: {
    color: '#2ecc71',
    fontSize: 12,
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  purchaseModal: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 20,
    minWidth: 280,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#d4af37',
  },
  purchaseTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d4af37',
    marginBottom: 15,
  },
  purchaseDetails: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  purchasePrice: {
    fontSize: 16,
    color: '#2ecc71',
    marginBottom: 20,
    fontWeight: '600',
  },
  purchaseButtons: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
  },
  purchaseCancelButton: {
    backgroundColor: '#495057',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 100,
  },
  purchaseCancelButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  purchaseConfirmButton: {
    backgroundColor: '#2ecc71',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 100,
  },
  purchaseConfirmButtonText: {
    color: '#1a1a2e',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});
