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

interface DrawPassPack {
  id: string;
  passes: number;
  price: number;
  priceUSD: string;
  priceVND: string;
  priceKRW: string;
  priceCNY: string;
  bestValue?: boolean;
  discount?: number;
}

const DRAW_PASS_PACKS: DrawPassPack[] = [
  {
    id: 'tier1',
    passes: 10,
    price: 0.99,
    priceUSD: '$0.99',
    priceVND: '25.000 VND',
    priceKRW: '₩1,200',
    priceCNY: '¥7',
  },
  {
    id: 'tier2',
    passes: 50,
    price: 4.99,
    priceUSD: '$4.99',
    priceVND: '125.000 VND',
    priceKRW: '₩6,000',
    priceCNY: '¥35',
    discount: 1,
  },
  {
    id: 'tier3',
    passes: 100,
    price: 9.99,
    priceUSD: '$9.99',
    priceVND: '250.000 VND',
    priceKRW: '₩12,000',
    priceCNY: '¥70',
    bestValue: true,
    discount: 20,
  },
];

interface DrawPassStoreProps {
  onClose: () => void;
  currentBalance?: number;
  onPurchase?: (newBalance: number) => void;
}

export default function DrawPassStore({
  onClose,
  currentBalance = 0,
  onPurchase,
}: DrawPassStoreProps) {
  const { t, i18n } = useTranslation();
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showPurchaseAlertModal, setShowPurchaseAlertModal] = useState(false);
  const [selectedPack, setSelectedPack] = useState<DrawPassPack | null>(null);
  const [drawPassBalance, setDrawPassBalance] = useState(currentBalance);
  const [showWatchVideoModal, setShowWatchVideoModal] = useState(false);
  const [isWatchingVideo, setIsWatchingVideo] = useState(false);

  const getPrice = (pack: DrawPassPack): string => {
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

  const handlePurchase = (pack: DrawPassPack) => {
    setSelectedPack(pack);
    setShowPurchaseModal(true);
  };

  const confirmPurchase = () => {
    if (selectedPack) {
      setShowPurchaseModal(false);
      setShowPurchaseAlertModal(true);
    }
  };

  const watchVideoForPass = async () => {
    setIsWatchingVideo(true);
    // Simulate video watching (3 seconds)
    setTimeout(() => {
      const newBalance = drawPassBalance + 1;
      setDrawPassBalance(newBalance);
      if (onPurchase) {
        onPurchase(newBalance);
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
        <Text style={styles.headerTitle}>{t('drawpasses.title')}</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Current Balance */}
        <View style={styles.balanceBox}>
          <Text style={styles.balanceLabel}>{t('drawpasses.balanceLabel')}</Text>
          <Text style={styles.balanceAmount}>
            {drawPassBalance > 0
              ? t('drawpasses.passes_remaining', { count: drawPassBalance })
              : '0 passes remaining'}
          </Text>
        </View>

        {/* Free Pass - Watch Video */}
        <TouchableOpacity
          style={styles.watchVideoButton}
          onPress={() => setShowWatchVideoModal(true)}
        >
          <Text style={styles.watchVideoEmoji}>🎬</Text>
          <Text style={styles.watchVideoText}>Watch Video</Text>
          <Text style={styles.watchVideoSubtext}>Earn 1 Free Pass</Text>
        </TouchableOpacity>

        {/* Description */}
        <Text style={styles.description}>{t('drawpasses.description')}</Text>

        {/* Draw Pass Packs */}
        <View style={styles.packsContainer}>
          {DRAW_PASS_PACKS.map((pack) => (
            <View key={pack.id} style={styles.packWrapper}>
              {pack.bestValue && (
                <View style={styles.bestValueBadge}>
                  <Text style={styles.bestValueText}>⭐ {t('drawpasses.bestValue')}</Text>
                </View>
              )}
              {pack.discount && !pack.bestValue && (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>-{pack.discount}%</Text>
                </View>
              )}

              <View style={[styles.packCard, pack.bestValue && styles.packCardHighlight]}>
                <Text style={styles.ticketEmoji}>🎫</Text>
                <Text style={styles.passAmount}>{pack.passes}</Text>
                <Text style={styles.passLabel}>{t('drawpasses.passes')}</Text>

                <View style={styles.priceSection}>
                  <Text style={styles.price}>{getPrice(pack)}</Text>
                  <Text style={styles.pricePerPass}>
                    {((pack.passes / pack.price) | 0).toLocaleString()} passes/$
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
                    {t('drawpasses.buyNow')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Info */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>{t('drawpasses.disclaimer')}</Text>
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
            <Text style={styles.purchaseTitle}>🎫 Confirm Purchase</Text>
            {selectedPack && (
              <>
                <Text style={styles.purchaseDetails}>
                  {selectedPack.passes} Draw Passes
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
            <Text style={styles.purchaseAlertEmoji}>🎊🎫🎊</Text>
            <Text style={styles.purchaseAlertTitle}>💎 Coming Soon!</Text>
            <Text style={styles.purchaseAlertMessage}>
              RevenueCat integration launching soon.
            </Text>

            {selectedPack && (
              <View style={styles.purchaseAlertDetails}>
                <Text style={styles.purchaseAlertPasses}>
                  {selectedPack.passes}
                </Text>
                <Text style={styles.purchaseAlertPassesLabel}>Draw Passes</Text>
                <Text style={styles.purchaseAlertPrice}>{getPrice(selectedPack)}</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.purchaseAlertButton}
              onPress={() => {
                if (selectedPack) {
                  const newBalance = drawPassBalance + selectedPack.passes;
                  setDrawPassBalance(newBalance);
                  if (onPurchase) {
                    onPurchase(newBalance);
                  }
                }
                setShowPurchaseAlertModal(false);
                setSelectedPack(null);
              }}
            >
              <Text style={styles.purchaseAlertButtonText}>Got It!</Text>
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
          <View style={[styles.alertModalContent, styles.watchVideoModalContent]}>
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
                  Watch a quick video to earn 1 free draw pass!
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
                    onPress={watchVideoForPass}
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
  description: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  balanceBox: {
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    borderLeftWidth: 4,
    borderLeftColor: '#2ecc71',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  balanceLabel: {
    color: '#2ecc71',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  balanceAmount: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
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
  ticketEmoji: {
    fontSize: 40,
    marginBottom: 10,
  },
  passAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#d4af37',
  },
  passLabel: {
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
  pricePerPass: {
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
  purchaseAlertPasses: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#d4af37',
  },
  purchaseAlertPassesLabel: {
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
  watchVideoModalContent: {
    backgroundColor: '#1a3a3a',
    borderColor: '#d4af37',
    minWidth: 300,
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
