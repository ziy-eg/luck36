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

interface VIPScreenProps {
  onClose: () => void;
}

export default function VIPScreen({ onClose }: VIPScreenProps) {
  const { t, i18n } = useTranslation();
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showPurchaseAlertModal, setShowPurchaseAlertModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'lifetime' | null>(null);
  const [vipStatus, setVipStatus] = useState<'none' | 'monthly' | 'lifetime'>('none');

  const getPrice = (type: 'monthly' | 'lifetime'): string => {
    const prices = {
      monthly: {
        en: '$4.99',
        vi: '125.000 VND',
        ko: '₩6,000',
        zh: '¥35',
      },
      lifetime: {
        en: '$29.99',
        vi: '750.000 VND',
        ko: '₩36,000',
        zh: '¥210',
      },
    };

    const lang = i18n.language as 'en' | 'vi' | 'ko' | 'zh';
    return prices[type][lang] || prices[type]['en'];
  };

  const handlePurchase = (plan: 'monthly' | 'lifetime') => {
    setSelectedPlan(plan);
    setShowPurchaseModal(true);
  };

  const confirmPurchase = () => {
    if (selectedPlan) {
      setShowPurchaseModal(false);
      setShowPurchaseAlertModal(true);
    }
  };

  const getStatusText = (): string => {
    if (vipStatus === 'none') return 'Not VIP';
    if (vipStatus === 'monthly') return 'Monthly VIP (Active)';
    return 'Lifetime VIP (Active)';
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.closeButton}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('vip.title')}</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Description */}
        <Text style={styles.description}>{t('vip.description')}</Text>

        {/* Current Status */}
        <View
          style={[
            styles.statusBox,
            vipStatus === 'monthly' && styles.statusBoxMonthly,
            vipStatus === 'lifetime' && styles.statusBoxLifetime,
          ]}
        >
          <Text
            style={[
              styles.statusLabel,
              vipStatus === 'monthly' && styles.statusLabelMonthly,
              vipStatus === 'lifetime' && styles.statusLabelLifetime,
            ]}
          >
            {t('vip.currentStatus', { status: getStatusText() })}
          </Text>
        </View>

        {/* VIP Plans */}
        <View style={styles.plansContainer}>
          {/* Monthly VIP */}
          <View style={styles.planCard}>
            <Text style={styles.planIcon}>🔄</Text>
            <Text style={styles.planTitle}>{t('vip.monthlyTitle')}</Text>
            <Text style={styles.planPrice}>{getPrice('monthly')}</Text>
            <Text style={styles.planBenefit}>{t('vip.monthlyBenefit')}</Text>

            <TouchableOpacity
              style={[
                styles.subscribeButton,
                vipStatus === 'monthly' && styles.subscribeButtonActive,
              ]}
              onPress={() => handlePurchase('monthly')}
            >
              <Text
                style={[
                  styles.subscribeButtonText,
                  vipStatus === 'monthly' && styles.subscribeButtonTextActive,
                ]}
              >
                {vipStatus === 'monthly' ? '✅ ACTIVE' : t('vip.subscribe')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Lifetime VIP */}
          <View style={[styles.planCard, styles.planCardHighlight]}>
            <View style={styles.bestValueBadge}>
              <Text style={styles.bestValueText}>⭐ BEST VALUE</Text>
            </View>
            <Text style={styles.planIcon}>💎</Text>
            <Text style={styles.planTitle}>{t('vip.lifetimeTitle')}</Text>
            <Text style={[styles.planPrice, styles.planPriceHighlight]}>
              {getPrice('lifetime')}
            </Text>
            <Text style={styles.planBenefit}>{t('vip.lifetimeBenefit')}</Text>

            <TouchableOpacity
              style={[
                styles.subscribeButton,
                styles.subscribeButtonHighlight,
                vipStatus === 'lifetime' && styles.subscribeButtonActive,
              ]}
              onPress={() => handlePurchase('lifetime')}
            >
              <Text
                style={[
                  styles.subscribeButtonText,
                  styles.subscribeButtonTextHighlight,
                  vipStatus === 'lifetime' && styles.subscribeButtonTextActive,
                ]}
              >
                {vipStatus === 'lifetime' ? '✅ ACTIVE' : t('vip.subscribe')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Benefits Section */}
        <View style={styles.benefitsSection}>
          <Text style={styles.benefitsTitle}>✨ VIP Benefits</Text>
          <View style={styles.benefitsList}>
            {t('vip.benefits', { returnObjects: true }).map(
              (benefit: string, index: number) => (
                <View key={index} style={styles.benefitItem}>
                  <Text style={styles.benefitText}>{benefit}</Text>
                </View>
              )
            )}
          </View>
        </View>

        {/* Manage Subscription */}
        {vipStatus !== 'none' && (
          <TouchableOpacity
            style={styles.manageButton}
            onPress={() =>
              Alert.alert('📱 Manage Subscription', 'Coming Soon!\n\nManage your subscription in device settings.')
            }
          >
            <Text style={styles.manageButtonText}>{t('vip.manageSubscription')}</Text>
          </TouchableOpacity>
        )}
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
            {selectedPlan && (
              <>
                <Text style={styles.purchaseDetails}>
                  {selectedPlan === 'monthly' ? t('vip.monthlyTitle') : t('vip.lifetimeTitle')}
                </Text>
                <Text style={styles.purchasePrice}>{getPrice(selectedPlan)}</Text>
                <Text style={styles.purchaseSubtitle}>
                  {selectedPlan === 'monthly'
                    ? t('vip.monthlyBenefit')
                    : t('vip.lifetimeBenefit')}
                </Text>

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
          <View style={[styles.modalContent, styles.purchaseAlertModal]}>
            <Text style={styles.purchaseAlertEmoji}>🎊💎🎊</Text>
            <Text style={styles.purchaseAlertTitle}>💎 {t('purchase.comingSoon')}</Text>
            <Text style={styles.purchaseAlertMessage}>{t('purchase.revenuecatIntegration')}</Text>

            {selectedPlan && (
              <View style={styles.purchaseAlertDetails}>
                <Text style={styles.purchaseAlertPlan}>
                  {selectedPlan === 'monthly' ? t('vip.monthlyTitle') : t('vip.lifetimeTitle')}
                </Text>
                <Text style={styles.purchaseAlertPrice}>{getPrice(selectedPlan)}</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.purchaseAlertButton}
              onPress={() => {
                setShowPurchaseAlertModal(false);
                if (selectedPlan) {
                  setVipStatus(selectedPlan);
                }
              }}
            >
              <Text style={styles.purchaseAlertButtonText}>Got It!</Text>
            </TouchableOpacity>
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
  statusBox: {
    backgroundColor: 'rgba(149, 157, 165, 0.1)',
    borderLeftWidth: 4,
    borderLeftColor: '#6c757d',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  statusBoxMonthly: {
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
    borderLeftColor: '#3498db',
  },
  statusBoxLifetime: {
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    borderLeftColor: '#2ecc71',
  },
  statusLabel: {
    color: '#6c757d',
    fontSize: 13,
    fontWeight: '600',
  },
  statusLabelMonthly: {
    color: '#3498db',
  },
  statusLabelLifetime: {
    color: '#2ecc71',
  },
  plansContainer: {
    gap: 15,
    marginBottom: 25,
  },
  planCard: {
    backgroundColor: '#16213e',
    borderWidth: 2,
    borderColor: '#495057',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },
  planCardHighlight: {
    borderColor: '#d4af37',
    backgroundColor: '#1a3a1a',
  },
  bestValueBadge: {
    position: 'absolute',
    top: -12,
    right: 10,
    backgroundColor: '#d4af37',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    zIndex: 10,
  },
  bestValueText: {
    color: '#1a1a2e',
    fontWeight: 'bold',
    fontSize: 11,
  },
  planIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  planPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#d4af37',
    marginBottom: 5,
  },
  planPriceHighlight: {
    color: '#2ecc71',
  },
  planBenefit: {
    fontSize: 12,
    color: '#999',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  subscribeButton: {
    backgroundColor: '#495057',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 150,
  },
  subscribeButtonHighlight: {
    backgroundColor: '#2ecc71',
  },
  subscribeButtonActive: {
    backgroundColor: '#6c757d',
    opacity: 0.6,
  },
  subscribeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    textAlign: 'center',
  },
  subscribeButtonTextHighlight: {
    color: '#1a1a2e',
  },
  subscribeButtonTextActive: {
    color: '#fff',
  },
  benefitsSection: {
    marginBottom: 20,
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#d4af37',
    marginBottom: 12,
  },
  benefitsList: {
    gap: 8,
  },
  benefitItem: {
    backgroundColor: '#16213e',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#2ecc71',
  },
  benefitText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '500',
  },
  manageButton: {
    backgroundColor: '#495057',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 15,
    borderWidth: 1,
    borderColor: '#6c757d',
  },
  manageButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 14,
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
    marginBottom: 5,
    fontWeight: '600',
  },
  purchaseSubtitle: {
    fontSize: 12,
    color: '#999',
    marginBottom: 20,
    fontStyle: 'italic',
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
  modalContent: {
    padding: 25,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 280,
    backgroundColor: '#16213e',
    borderWidth: 2,
    borderColor: '#495057',
  },
  purchaseAlertModal: {
    backgroundColor: '#1a3a3a',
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
  },
  purchaseAlertPlan: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#d4af37',
    textAlign: 'center',
    marginBottom: 5,
  },
  purchaseAlertPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2ecc71',
    textAlign: 'center',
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
});
