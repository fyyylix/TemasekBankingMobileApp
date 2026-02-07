/**
 * ScanScreen - QR Code Scanner for 2FA challenges
 */
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Vibration,
} from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import { parseQRCode, isValidChallengeId } from '../utils/qrParser';
import { cacheChallengeId } from '../services/storage';

export default function ScanScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const scanTimeoutRef = useRef(null);

  useEffect(() => {
    requestCameraPermission();

    return () => {
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }
    };
  }, []);

  const requestCameraPermission = async () => {
    try {
      console.log('📷 [SCAN] Requesting camera permission...');
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
      console.log('📷 [SCAN] Camera permission:', status);
    } catch (error) {
      console.error('❌ [SCAN] Error requesting camera permission:', error);
      Alert.alert('Error', 'Failed to request camera permission');
    }
  };

  const handleBarCodeScanned = async ({ type, data }) => {
    if (scanned) {
      return; // Prevent multiple scans
    }

    setScanned(true);
    Vibration.vibrate(100); // Haptic feedback

    console.log('📱 [SCAN] QR Code scanned:', data);

    // Parse the QR code
    const challengeId = parseQRCode(data);

    if (!challengeId || !isValidChallengeId(challengeId)) {
      console.log('⚠️ [SCAN] Invalid QR code data');
      Alert.alert(
        'Invalid QR Code',
        'This is not a valid 2FA QR code. Please scan the QR code from your browser login page.',
        [
          {
            text: 'Scan Again',
            onPress: () => {
              scanTimeoutRef.current = setTimeout(() => {
                setScanned(false);
              }, 1000);
            },
          },
        ]
      );
      return;
    }

    console.log('✅ [SCAN] Valid challenge ID:', challengeId);

    // Cache the challenge ID for debugging
    try {
      await cacheChallengeId(challengeId);
    } catch (error) {
      console.warn('⚠️ [SCAN] Could not cache challenge ID:', error);
    }

    // Navigate to approve screen with challengeId
    navigation.navigate('Approve', { challengeId });

    // Reset scan state after navigation (with delay)
    scanTimeoutRef.current = setTimeout(() => {
      setScanned(false);
    }, 2000);
  };

  // Requesting permission
  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.messageText}>Requesting camera permission...</Text>
      </View>
    );
  }

  // Permission denied
  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.icon}>📷</Text>
        <Text style={styles.messageText}>No access to camera</Text>
        <Text style={styles.helperText}>
          Please enable camera permissions in your device settings to scan QR codes
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={requestCameraPermission}
        >
          <Text style={styles.buttonText}>Request Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Camera view
  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.topOverlay} />
          <View style={styles.middleRow}>
            <View style={styles.sideOverlay} />
            <View style={styles.scanArea}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <View style={styles.sideOverlay} />
          </View>
          <View style={styles.bottomOverlay}>
            <View style={styles.instructionBox}>
              <Text style={styles.instructionText}>
                Position the QR code within the frame
              </Text>
              <Text style={styles.subText}>
                {scanned ? '✓ Code detected!' : 'Point your camera at the 2FA QR code'}
              </Text>
            </View>
          </View>
        </View>
      </CameraView>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.cancelButtonText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101F37',
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 64,
    marginBottom: 24,
  },
  messageText: {
    color: '#E5E5E5',
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },
  helperText: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 40,
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#C8B59A',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#101F37',
    fontWeight: '600',
    fontSize: 16,
  },
  camera: {
    flex: 1,
    width: '100%',
  },
  overlay: {
    flex: 1,
  },
  topOverlay: {
    flex: 1,
    backgroundColor: 'rgba(16,31,55,0.7)',
  },
  middleRow: {
    flexDirection: 'row',
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: 'rgba(16,31,55,0.7)',
  },
  scanArea: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#C8B59A',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  bottomOverlay: {
    flex: 1,
    backgroundColor: 'rgba(16,31,55,0.7)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 30,
  },
  instructionBox: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  instructionText: {
    color: '#E5E5E5',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  subText: {
    color: '#888',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  cancelButton: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
  },
  cancelButtonText: {
    color: '#E5E5E5',
    fontSize: 16,
    fontWeight: '600',
  },
});
