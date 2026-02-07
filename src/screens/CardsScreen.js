/**
 * CardsScreen - Home screen with cards display, payment, and QR scan
 */
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Animated,
  Dimensions,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Keyboard,
  ScrollView,
} from 'react-native';
import { logout } from '../services/auth';
import { getDiagnosticsInfo } from '../services/apiClient';
import { fetchCards } from '../services/card';
import { submitTransaction } from '../services/transaction';
import { DEBUG_MODE } from '../config/api';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.75;
const CARD_SPACING = width * 0.05;

export default function CardsScreen({ navigation, route }) {
  const [cards, setCards] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [diagnostics, setDiagnostics] = useState(null);
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('Demo Cafe');
  const [result, setResult] = useState(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadInitialData();
  }, []);

  // Handle params from QR scan (merchant/amount)
  useEffect(() => {
    if (route?.params?.merchant) setMerchant(route.params.merchant);
    if (route?.params?.amount) setAmount(route.params.amount);
  }, [route?.params]);

  const loadInitialData = async () => {
    await Promise.all([
      loadCards(),
      loadDiagnostics(),
    ]);
  };

  const loadCards = async () => {
    try {
      setLoading(true);
      const data = await fetchCards();
      setCards(data || []);
    } catch (error) {
      console.log('ℹ️ [CARDS] Cards endpoint not available:', error.message);
      // Cards endpoint might not exist - use demo card
      setCards([
        { id: '1', cardName: 'Demo Card', last4: '1234', isLocked: false },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const loadDiagnostics = async () => {
    try {
      const info = await getDiagnosticsInfo();
      setDiagnostics(info);
      console.log('🔍 [CARDS] Diagnostics loaded:', info);
    } catch (error) {
      console.error('❌ [CARDS] Failed to load diagnostics:', error);
    }
  };

  const handlePay = async () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount.');
      return;
    }

    if (cards.length === 0) {
      Alert.alert('No Card', 'No card available for payment.');
      return;
    }

    const card = cards[selectedIndex];
    if (card.isLocked) {
      Alert.alert('Card Locked', 'This card is locked. Please unlock it first.');
      return;
    }

    setPaymentLoading(true);
    setResult(null);
    Keyboard.dismiss();

    try {
      console.log('💳 [CARDS] Processing payment:', {
        cardId: card.id,
        amount,
        merchant,
      });

      const res = await submitTransaction(
        card.id,
        parseFloat(amount),
        merchant,
        uuidv4() // Idempotency key
      );

      setResult(res);
      
      if (res.approved) {
        setAmount(''); // Clear amount on success
        Alert.alert('✅ Payment Successful', res.message);
      }
    } catch (error) {
      console.error('❌ [CARDS] Payment error:', error);
      if (error.message === '401' || error.message.includes('Authentication')) {
        Alert.alert('Session Expired', 'Please login again.', [
          { text: 'OK', onPress: () => navigation.replace('Login') }
        ]);
      } else {
        setResult({ approved: false, message: error.message });
      }
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              navigation.replace('Login');
            } catch (error) {
              console.error('Logout error:', error);
              navigation.replace('Login');
            }
          },
        },
      ]
    );
  };

  const handleScanQR = () => {
    navigation.navigate('Scan');
  };

  const renderCard = ({ item, index }) => {
    const inputRange = [
      (index - 1) * (CARD_WIDTH + CARD_SPACING),
      index * (CARD_WIDTH + CARD_SPACING),
      (index + 1) * (CARD_WIDTH + CARD_SPACING),
    ];
    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.9, 1, 0.9],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
        <View style={[styles.cardInner, item.isLocked && styles.lockedCard]}>
          <Text style={styles.cardName}>{item.cardName}</Text>
          <Text style={styles.cardNumber}>**** {item.last4}</Text>
          {item.isLocked && <Text style={styles.lockedBadge}>LOCKED</Text>}
        </View>
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#C8B59A" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header with logout */}
      <View style={styles.header}>
        <Text style={styles.welcomeText}>
          {diagnostics?.tokenEmail ? `Welcome, ${diagnostics.tokenEmail}` : 'Welcome'}
        </Text>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Cards List */}
      {cards.length > 0 && (
        <Animated.FlatList
          data={cards}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={CARD_WIDTH + CARD_SPACING}
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: (width - CARD_WIDTH) / 2 }}
          renderItem={renderCard}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: true }
          )}
          onMomentumScrollEnd={(ev) => {
            const idx = Math.round(ev.nativeEvent.contentOffset.x / (CARD_WIDTH + CARD_SPACING));
            setSelectedIndex(Math.max(0, Math.min(idx, cards.length - 1)));
          }}
          style={styles.cardList}
        />
      )}

      {/* QR Scan Button */}
      <TouchableOpacity style={styles.scanButton} onPress={handleScanQR}>
        <Text style={styles.scanButtonIcon}>📷</Text>
        <Text style={styles.scanButtonText}>Scan 2FA QR Code</Text>
      </TouchableOpacity>

      {/* Payment Section */}
      {cards.length > 0 && (
        <View style={styles.paymentBox}>
          <Text style={styles.sectionTitle}>💳 Make a Payment</Text>
          
          <Text style={styles.label}>Merchant</Text>
          <TextInput
            style={styles.input}
            value={merchant}
            onChangeText={setMerchant}
            placeholder="Merchant Name"
            placeholderTextColor="#666"
          />

          <Text style={styles.label}>Amount (SGD)</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor="#666"
            keyboardType="decimal-pad"
          />

          <TouchableOpacity
            style={[styles.payButton, paymentLoading && styles.disabledButton]}
            onPress={handlePay}
            disabled={paymentLoading}
          >
            {paymentLoading ? (
              <ActivityIndicator color="#101F37" />
            ) : (
              <Text style={styles.payButtonText}>Pay</Text>
            )}
          </TouchableOpacity>

          {result && (
            <View style={[styles.resultBox, result.approved ? styles.successBox : styles.errorBox]}>
              <Text style={[styles.resultText, result.approved ? styles.successText : styles.errorText]}>
                {result.approved ? '✅' : '❌'} {result.message}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Debug Diagnostics (dev only) */}
      {DEBUG_MODE && diagnostics && (
        <View style={styles.debugBox}>
          <Text style={styles.debugTitle}>🔧 Debug Info</Text>
          <Text style={styles.debugText}>API: {diagnostics.baseUrl}</Text>
          <Text style={styles.debugText}>Device: {diagnostics.deviceId?.substring(0, 12)}...</Text>
          <Text style={styles.debugText}>Token: {diagnostics.tokenPresent ? '✅ Present' : '❌ Missing'}</Text>
          <Text style={styles.debugText}>Email: {diagnostics.tokenEmail || 'N/A'}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101F37',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#101F37',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#888',
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 8,
  },
  welcomeText: {
    color: '#E5E5E5',
    fontSize: 14,
    flex: 1,
  },
  logoutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
  },
  logoutButtonText: {
    color: '#C8B59A',
    fontWeight: '600',
  },
  cardList: {
    flexGrow: 0,
    marginTop: 10,
  },
  card: {
    width: CARD_WIDTH,
    marginHorizontal: CARD_SPACING / 2,
    alignItems: 'center',
  },
  cardInner: {
    backgroundColor: '#1a2d47',
    borderRadius: 20,
    padding: 28,
    minHeight: 160,
    width: '100%',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    borderWidth: 1,
    borderColor: '#2a3d57',
  },
  lockedCard: {
    opacity: 0.7,
  },
  cardName: {
    color: '#E5E5E5',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  cardNumber: {
    color: '#888',
    fontSize: 18,
    letterSpacing: 2,
  },
  lockedBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#d32f2f',
    color: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 10,
    fontWeight: 'bold',
    overflow: 'hidden',
  },
  scanButton: {
    backgroundColor: '#C8B59A',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginHorizontal: 24,
    marginTop: 20,
    gap: 10,
  },
  scanButtonIcon: {
    fontSize: 20,
  },
  scanButtonText: {
    color: '#101F37',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Payment Section
  paymentBox: {
    margin: 24,
    marginTop: 20,
    padding: 20,
    backgroundColor: '#1a2d47',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2a3d57',
  },
  sectionTitle: {
    color: '#E5E5E5',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  label: {
    color: '#888',
    fontSize: 12,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#101F37',
    borderRadius: 8,
    padding: 14,
    color: '#E5E5E5',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#2a3d57',
  },
  payButton: {
    backgroundColor: '#C8B59A',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  payButtonText: {
    color: '#101F37',
    fontSize: 18,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.6,
  },
  resultBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
  },
  successBox: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.5)',
  },
  errorBox: {
    backgroundColor: 'rgba(244, 67, 54, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(244, 67, 54, 0.5)',
  },
  resultText: {
    fontSize: 14,
    textAlign: 'center',
  },
  successText: {
    color: '#4CAF50',
  },
  errorText: {
    color: '#f44336',
  },
  // Debug section
  debugBox: {
    margin: 16,
    marginTop: 0,
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  debugTitle: {
    color: '#C8B59A',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  debugText: {
    color: '#666',
    fontSize: 11,
    marginBottom: 2,
    fontFamily: 'monospace',
  },
});
