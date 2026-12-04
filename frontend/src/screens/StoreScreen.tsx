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
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';

interface TokenPack {
  id: string;
  tokens: number;
  price: number;
  priceUSD: string;
  priceVND: string;
  priceKRW: string;
  priceCNY: string;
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
    priceKRW: '₩1,200',
    priceCNY: '¥7',
  },
  {
    id: 'tier2',
    tokens: 5000,
    price: 4.99,
    priceUSD: '$4.99',
    priceVND: '125.000 VND',
    priceKRW: '₩6,000',
    priceCNY: '¥35',
    discount: 1,
  },
  {
    id: 'tier3',
    tokens: 10000,
    price: 9.99,
    priceUSD: '$9.99',
    priceVND: '250.000 VND',
    priceKRW: '₩12,000',
    priceCNY: '¥70',
    bestValue: true,
    discount: 17,
  },
  {
    id: 'tier4',
    tokens: 25000,
    price: 19.99,
    priceUSD: '$19.99',
    priceVND: '500.000 VND',
    priceKRW: '₩24,000',
    priceCNY: '¥140',
    discount: 20,
  },
  {
    id: 'tier5',
    tokens: 50000,
    price: 39.99,
    priceUSD: '$39.99',
    priceVND: '1.000.000 VND',
    priceKRW: '₩48,000',
    priceCNY: '¥280',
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
  const [showPurchaseAlertModal, setShowPurchaseAlertModal] = useState(false);
  const [showRestorePurchasesModal, setShowRestorePurchasesModal] = useState(false);
  const [showRestoringModal, setShowRestoringModal] = useState(false);
  const [showRestoreCompleteModal, setShowRestoreCompleteModal] = useState(false);
  const [selectedPack, setSelectedPack] = useState<TokenPack | null>(null);
  const [showWatchVideoModal, setShowWatchVideoModal] = useState(false);
  const [isWatchingVideo, setIsWatchingVideo] = useState(false);

  const getPrice = (pack: TokenPack): string => {
    switch (i18n.language) {
      case 'vi':
        return pack.priceVND;
      case 'ko':
        return pack.priceKRW;
      case 'zh':
        return pack.priceCNY;
      default:
        return pack.priceUSD;
    }
  };

  const handlePurchase = (pack: TokenPack) => {
    setSelectedPack(pack);
    setShowPurchaseModal(true);
  };

  const confirmPurchase = () => {
    if (selectedPack) {
      setShowPurchaseModal(false);
      setShowPurchaseAlertModal(true);
    }
  };

  const watchVideoForTokens = async () => {
    setIsWatchingVideo(true);
    // Simulate video watching (3 seconds)
    setTimeout(() => {
      if (onPurchase) {
        onPurchase(500);
      }
      setIsWatchingVideo(false);
      setShowWatchVideoModal(false);
    }, 3000);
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

        {/* Free Tokens - Watch Video */}
        <TouchableOpacity
          style={styles.watchVideoButton}
          onPress={() => setShowWatchVideoModal(true)}
        >
          <Text style={styles.watchVideoEmoji}>🎬</Text>
          <Text style={styles.watchVideoText}>Watch Video</Text>
          <Text style={styles.watchVideoSubtext}>Earn 500 Tokens</Text>
        </TouchableOpacity>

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
          onPress={() => setShowRestorePurchasesModal(true)}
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

      {/* Purchase Alert Modal (Coming Soon) */}
      <Modal
        visible={showPurchaseAlertModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPurchaseAlertModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.alertModalContent, styles.purchaseAlertModal]}>
            <Text style={styles.purchaseAlertEmoji}>🎊💰🎊</Text>
            <Text style={styles.purchaseAlertTitle}>💎 Coming Soon!</Text>
            <Text style={styles.purchaseAlertMessage}>
              RevenueCat integration launching soon.
            </Text>

            {selectedPack && (
              <View style={styles.purchaseAlertDetails}>
                <Text style={styles.purchaseAlertTokens}>
                  {selectedPack.tokens.toLocaleString()}
                </Text>
                <Text style={styles.purchaseAlertTokensLabel}>LUCK Tokens</Text>
                <Text style={styles.purchaseAlertPrice}>{getPrice(selectedPack)}</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.purchaseAlertButton}
              onPress={() => {
                setShowPurchaseAlertModal(false);
                setSelectedPack(null);
              }}
            >
              <Text style={styles.purchaseAlertButtonText}>Got It!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Restore Purchases Modal */}
      <Modal
        visible={showRestorePurchasesModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowRestorePurchasesModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.alertModalContent, styles.restoreModal]}>
            <Text style={styles.restoreEmoji}>📱✨📱</Text>
            <Text style={styles.restoreTitle}>Restore Purchases</Text>
            <Text style={styles.restoreMessage}>
              Syncs your previous purchases from the App Store or Google Play.
            </Text>

            <View style={styles.restoreInfo}>
              <Text style={styles.restoreInfoTitle}>✓ Automatic Sync</Text>
              <Text style={styles.restoreInfoText}>
                Your purchases automatically sync when you sign in with the same account.
              </Text>
            </View>

            <View style={styles.restoreInfo}>
              <Text style={styles.restoreInfoTitle}>✓ Manual Restore</Text>
              <Text style={styles.restoreInfoText}>
                Tap the button below to manually restore purchases from your platform account.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.restoreButton2}
              onPress={() => {
                setShowRestorePurchasesModal(false);
                setShowRestoringModal(true);
              }}
            >
              <Text style={styles.restoreButtonText2}>Restore Now</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.restoreDismissButton}
              onPress={() => setShowRestorePurchasesModal(false)}
            >
              <Text style={styles.restoreDismissButtonText}>Dismiss</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Restoring Modal */}
      <Modal
        visible={showRestoringModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.alertModalContent, styles.restoringModal]}>
            <ActivityIndicator size="large" color="#2ecc71" style={{ marginBottom: 15 }} />
            <Text style={styles.restoringTitle}>🔄 Restoring Purchases</Text>
            <Text style={styles.restoringMessage}>
              Syncing your purchases from the App Store...
            </Text>

            <View style={styles.restoringDots}>
              <Text style={styles.restoringDot}>●</Text>
              <Text style={styles.restoringDot}>●</Text>
              <Text style={styles.restoringDot}>●</Text>
            </View>

            <TouchableOpacity
              style={{ marginTop: 20 }}
              onPress={() => {
                setShowRestoringModal(false);
                setShowRestoreCompleteModal(true);
              }}
            >
              <Text style={styles.restoringSkipText}>Skip</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Restore Complete Modal */}
      <Modal
        visible={showRestoreCompleteModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowRestoreCompleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.alertModalContent, styles.restoreCompleteModal]}>
            <Text style={styles.restoreCompleteEmoji}>✅🎉✅</Text>
            <Text style={styles.restoreCompleteTitle}>Restore Complete!</Text>
            <Text style={styles.restoreCompleteMessage}>
              Your purchases have been successfully synced!
            </Text>

            <View style={styles.restoreCompleteDetails}>
              <Text style={styles.restoreCompleteDetailText}>
                ✓ All purchases synced across devices
              </Text>
              <Text style={styles.restoreCompleteDetailText}>
                ✓ Your account is up to date
              </Text>
              <Text style={styles.restoreCompleteDetailText}>
                ✓ Ready to enjoy your content
              </Text>
            </View>

            <Text style={styles.restoreCompleteNote}>
              💡 This feature will be fully available soon when purchases are enabled.
            </Text>

            <TouchableOpacity
              style={styles.restoreCompleteButton}
              onPress={() => setShowRestoreCompleteModal(false)}
            >
              <Text style={styles.restoreCompleteButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Watch Video Modal */}
      <Modal
        visible={showWatchVideoModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => !isWatchingVideo && setShowWatchVideoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.watchVideoModalContent]}>
            {isWatchingVideo ? (
              <>
                <Text style={styles.watchVideoPlayingEmoji}>🎬</Text>
                <Text style={styles.watchVideoPlayingTitle}>Watching Video...</Text>
                <ActivityIndicator size="large" color="#d4af37" style={{ marginVertical: 20 }} />
                <Text style={styles.watchVideoPlayingCountdown}>Earning reward...</Text>
              </>
            ) : (
              <>
                <Text style={styles.watchVideoModalEmoji}>🎬✨</Text>
                <Text style={styles.watchVideoModalTitle}>Watch a Video</Text>
                <Text style={styles.watchVideoModalMessage}>
                  Watch a quick video to earn 500 free LUCK tokens!
                </Text>
                <View style={styles.watchVideoModalButtons}>
                  <TouchableOpacity
                    style={styles.watchVideoCancelButton}
                    onPress={() => setShowWatchVideoModal(false)}
                  >
                    <Text style={styles.watchVideoCancelButtonText}>Not Now</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.watchVideoConfirmButton}
                    onPress={watchVideoForTokens}
                  >
                    <Text style={styles.watchVideoConfirmButtonText}>Watch Now</Text>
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
  alertModalContent: {
    padding: 25,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 280,
    backgroundColor: '#16213e',
    borderWidth: 2,
    borderColor: '#495057',
  },
  purchaseAlertModal: {
    backgroundColor: '#1a3a2e',
    borderColor: '#d4af37',
    minWidth: 300,
  },
  purchaseAlertEmoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 15,
  },
  purchaseAlertTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#d4af37',
    textAlign: 'center',
    marginBottom: 10,
  },
  purchaseAlertMessage: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 15,
  },
  purchaseAlertDetails: {
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderLeftWidth: 4,
    borderLeftColor: '#d4af37',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 15,
    minWidth: 200,
    alignItems: 'center',
  },
  purchaseAlertTokens: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#d4af37',
  },
  purchaseAlertTokensLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
  },
  purchaseAlertPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2ecc71',
  },
  purchaseAlertButton: {
    backgroundColor: '#d4af37',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 150,
  },
  purchaseAlertButtonText: {
    color: '#1a1a2e',
    fontWeight: 'bold',
    fontSize: 15,
    textAlign: 'center',
  },
  restoreModal: {
    backgroundColor: '#1a3a2e',
    borderColor: '#2ecc71',
    minWidth: 300,
  },
  restoreEmoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 15,
  },
  restoreTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2ecc71',
    textAlign: 'center',
    marginBottom: 10,
  },
  restoreMessage: {
    fontSize: 13,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 15,
  },
  restoreInfo: {
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    borderLeftWidth: 3,
    borderLeftColor: '#2ecc71',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  restoreInfoTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2ecc71',
    marginBottom: 5,
  },
  restoreInfoText: {
    fontSize: 12,
    color: '#fff',
    lineHeight: 16,
  },
  restoreButton2: {
    backgroundColor: '#2ecc71',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 10,
    minWidth: 150,
  },
  restoreButtonText2: {
    color: '#1a1a2e',
    fontWeight: 'bold',
    fontSize: 14,
    textAlign: 'center',
  },
  restoreDismissButton: {
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#495057',
  },
  restoreDismissButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
    textAlign: 'center',
  },
  restoringModal: {
    backgroundColor: '#1a3a2e',
    borderColor: '#2ecc71',
    minWidth: 280,
  },
  restoringTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2ecc71',
    textAlign: 'center',
    marginBottom: 10,
  },
  restoringMessage: {
    fontSize: 13,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 15,
  },
  restoringDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  restoringDot: {
    fontSize: 20,
    color: '#2ecc71',
    fontWeight: 'bold',
  },
  restoringSkipText: {
    color: '#999',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '500',
  },
  restoreCompleteModal: {
    backgroundColor: '#1a3a1a',
    borderColor: '#2ecc71',
    minWidth: 300,
  },
  restoreCompleteEmoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 15,
  },
  restoreCompleteTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2ecc71',
    textAlign: 'center',
    marginBottom: 10,
  },
  restoreCompleteMessage: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 15,
  },
  restoreCompleteDetails: {
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    borderLeftWidth: 4,
    borderLeftColor: '#2ecc71',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  restoreCompleteDetailText: {
    fontSize: 12,
    color: '#2ecc71',
    marginVertical: 4,
    fontWeight: '500',
  },
  restoreCompleteNote: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  restoreCompleteButton: {
    backgroundColor: '#2ecc71',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 150,
  },
  restoreCompleteButtonText: {
    color: '#1a1a2e',
    fontWeight: 'bold',
    fontSize: 15,
    textAlign: 'center',
  },
  watchVideoButton: {
    backgroundColor: '#1a3a3a',
    borderWidth: 2,
    borderColor: '#d4af37',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 15,
    marginBottom: 15,
    alignItems: 'center',
  },
  watchVideoEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  watchVideoText: {
    color: '#d4af37',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  watchVideoSubtext: {
    color: '#999',
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  watchVideoModalContent: {
    backgroundColor: '#1a3a3a',
    borderColor: '#d4af37',
    borderWidth: 2,
    borderRadius: 12,
    padding: 25,
    minWidth: 300,
    alignItems: 'center',
  },
  watchVideoModalEmoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 15,
  },
  watchVideoModalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#d4af37',
    textAlign: 'center',
    marginBottom: 10,
  },
  watchVideoModalMessage: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  watchVideoModalButtons: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
  },
  watchVideoCancelButton: {
    backgroundColor: '#495057',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 100,
  },
  watchVideoCancelButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  watchVideoConfirmButton: {
    backgroundColor: '#d4af37',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 100,
  },
  watchVideoConfirmButtonText: {
    color: '#1a1a2e',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  watchVideoPlayingEmoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 15,
  },
  watchVideoPlayingTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d4af37',
    textAlign: 'center',
  },
  watchVideoPlayingCountdown: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});
