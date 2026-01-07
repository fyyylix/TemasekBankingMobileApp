import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Animated,
  Vibration,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useAuth } from '../context/AuthContext';
import { Button, LoadingOverlay, AlertModal } from '../components';
import { Colors, Typography, Spacing, BorderRadius } from '../constants/theme';
import ApiService from '../services/api';

const { width, height } = Dimensions.get('window');
const SCAN_AREA_SIZE = width * 0.7;

const QRScannerScreen = ({ navigation }) => {
  const { login } = useAuth();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    type: 'info',
    title: '',
    message: '',
  });

  // Animation for scan line
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate scan line
    const animateScanLine = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animateScanLine();
  }, []);

  const translateY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, SCAN_AREA_SIZE - 4],
  });

  // Show alert helper
  const showAlert = (type, title, message) => {
    setAlertConfig({
      visible: true,
      type,
      title,
      message,
    });
  };

  // Close alert and handle navigation if needed
  const closeAlert = (navigateToDashboard = false) => {
    setAlertConfig({ ...alertConfig, visible: false });
    if (navigateToDashboard) {
      navigation.replace('Dashboard');
    }
  };

  // Handle QR code scan
  const handleBarCodeScanned = async ({ type, data }) => {
    if (scanned || isProcessing) return;

    setScanned(true);
    setIsProcessing(true);
    Vibration.vibrate(100);

    try {
      // Parse QR code data
      let qrData;
      try {
        qrData = JSON.parse(data);
      } catch (e) {
        // If not JSON, treat as plain token
        qrData = { token: data };
      }

      // Validate QR code format
      if (!qrData.token) {
        throw { code: 'INVALID_QR', message: 'Invalid QR code format' };
      }

      // Check token expiry if timestamp is provided
      if (qrData.expiresAt) {
        const expiryTime = new Date(qrData.expiresAt).getTime();
        if (Date.now() > expiryTime) {
          throw {
            code: 'TOKEN_EXPIRED',
            message: 'This QR code has expired. Please generate a new one from the website.',
          };
        }
      }

      // Verify token with backend
      // For demo purposes, we'll simulate a successful response
      // In production, uncomment the API call below:
      // const response = await ApiService.verifyQRToken(qrData.token);

      // Simulated response for demo
      const response = {
        success: true,
        data: {
          token: 'demo_auth_token_' + Date.now(),
          user: {
            id: '12345',
            name: 'John Doe',
            email: 'john.doe@email.com',
            accountNumber: '****4567',
            balance: 25430.50,
            currency: 'SGD',
            lastLogin: new Date().toISOString(),
          },
        },
      };

      if (response.success) {
        // Save auth data
        const loginResult = await login(
          response.data.token,
          response.data.user
        );

        if (loginResult.success) {
          showAlert(
            'success',
            'Login Successful!',
            `Welcome back, ${response.data.user.name}!`
          );
          
          // Navigate after brief delay
          setTimeout(() => {
            closeAlert(true);
          }, 1500);
        } else {
          throw { code: 'SAVE_ERROR', message: 'Failed to save session' };
        }
      } else {
        throw response.error;
      }
    } catch (error) {
      console.error('QR verification error:', error);

      let errorTitle = 'Scan Failed';
      let errorMessage = 'An error occurred. Please try again.';

      switch (error.code) {
        case 'TOKEN_EXPIRED':
          errorTitle = 'QR Code Expired';
          errorMessage = error.message;
          break;
        case 'INVALID_QR':
          errorTitle = 'Invalid QR Code';
          errorMessage = 'This QR code is not valid for login. Please scan the QR code from our banking website.';
          break;
        case 'UNAUTHORIZED':
          errorTitle = 'Authentication Failed';
          errorMessage = 'The QR code could not be verified. Please try again.';
          break;
        case 'NETWORK_ERROR':
          errorTitle = 'Connection Error';
          errorMessage = 'Please check your internet connection and try again.';
          break;
        default:
          errorMessage = error.message || errorMessage;
      }

      showAlert('error', errorTitle, errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  // Reset scanner to try again
  const handleTryAgain = () => {
    setScanned(false);
    setAlertConfig({ ...alertConfig, visible: false });
  };

  // Permission not determined yet
  if (!permission) {
    return (
      <View style={styles.container}>
        <LoadingOverlay visible={true} message="Checking camera permission..." />
      </View>
    );
  }

  // Permission denied
  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionIcon}>📷</Text>
          <Text style={styles.permissionTitle}>Camera Access Required</Text>
          <Text style={styles.permissionText}>
            To scan QR codes for login, please allow camera access.
          </Text>
          <Button
            title="Grant Permission"
            onPress={requestPermission}
            variant="primary"
            size="large"
          />
          <Button
            title="Go Back"
            onPress={() => navigation.goBack()}
            variant="outline"
            size="medium"
            style={{ marginTop: Spacing.md }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      >
        {/* Overlay */}
        <View style={styles.overlay}>
          {/* Top overlay */}
          <View style={styles.overlayTop}>
            <Text style={styles.instructionText}>
              Position the QR code within the frame
            </Text>
          </View>

          {/* Middle section with scan area */}
          <View style={styles.overlayMiddle}>
            <View style={styles.overlaySide} />
            
            {/* Scan area */}
            <View style={styles.scanArea}>
              {/* Corner markers */}
              <View style={[styles.corner, styles.cornerTopLeft]} />
              <View style={[styles.corner, styles.cornerTopRight]} />
              <View style={[styles.corner, styles.cornerBottomLeft]} />
              <View style={[styles.corner, styles.cornerBottomRight]} />
              
              {/* Animated scan line */}
              <Animated.View
                style={[
                  styles.scanLine,
                  { transform: [{ translateY }] },
                ]}
              />
            </View>
            
            <View style={styles.overlaySide} />
          </View>

          {/* Bottom overlay */}
          <View style={styles.overlayBottom}>
            <Text style={styles.tipText}>
              💡 Scan the QR code displayed on the banking website
            </Text>
            
            {scanned && !isProcessing && (
              <Button
                title="Scan Again"
                onPress={handleTryAgain}
                variant="primary"
                size="medium"
                style={{ marginTop: Spacing.lg }}
              />
            )}
          </View>
        </View>
      </CameraView>

      {/* Loading overlay */}
      <LoadingOverlay 
        visible={isProcessing} 
        message="Verifying QR code..." 
      />

      {/* Alert modal */}
      <AlertModal
        visible={alertConfig.visible}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={() => {
          if (alertConfig.type === 'error') {
            handleTryAgain();
          } else {
            closeAlert(true);
          }
        }}
        confirmText={alertConfig.type === 'error' ? 'Try Again' : 'Continue'}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  overlayTop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: Spacing.xl,
  },
  overlayMiddle: {
    flexDirection: 'row',
  },
  overlaySide: {
    flex: 1,
    backgroundColor: Colors.overlay,
  },
  overlayBottom: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    paddingTop: Spacing.xl,
  },
  scanArea: {
    width: SCAN_AREA_SIZE,
    height: SCAN_AREA_SIZE,
    backgroundColor: 'transparent',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: Colors.accent,
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 8,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 8,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 8,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 8,
  },
  scanLine: {
    width: '100%',
    height: 3,
    backgroundColor: Colors.accent,
    opacity: 0.8,
  },
  instructionText: {
    color: Colors.white,
    fontSize: Typography.fontSizes.lg,
    textAlign: 'center',
    fontWeight: Typography.fontWeights.medium,
  },
  tipText: {
    color: Colors.textSecondary,
    fontSize: Typography.fontSizes.md,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  permissionIcon: {
    fontSize: 80,
    marginBottom: Spacing.lg,
  },
  permissionTitle: {
    fontSize: Typography.fontSizes.xxl,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
});

export default QRScannerScreen;
