import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  SafeAreaView,
  Dimensions,
  Animated,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Button, LoadingOverlay } from '../components';
import { Colors, Typography, Spacing } from '../constants/theme';

const { width, height } = Dimensions.get('window');

const LoginScreen = ({ navigation }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

  useEffect(() => {
    // If already authenticated, redirect to dashboard
    if (isAuthenticated && !isLoading) {
      navigation.replace('Dashboard');
    }
  }, [isAuthenticated, isLoading]);

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleQRLogin = () => {
    navigation.navigate('QRScanner');
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <LoadingOverlay visible={true} message="Checking session..." />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoIcon}>🏦</Text>
          </View>
          <Text style={styles.appName}>SecureBank</Text>
          <Text style={styles.tagline}>Your trusted banking partner</Text>
        </View>

        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>Welcome Back!</Text>
          <Text style={styles.welcomeSubtitle}>
            Scan the QR code from our website to securely access your account
          </Text>
        </View>

        {/* QR Code Illustration */}
        <View style={styles.illustrationContainer}>
          <View style={styles.qrIllustration}>
            <View style={styles.qrCorner} />
            <View style={[styles.qrCorner, styles.qrCornerTopRight]} />
            <View style={[styles.qrCorner, styles.qrCornerBottomLeft]} />
            <View style={[styles.qrCorner, styles.qrCornerBottomRight]} />
            <Text style={styles.qrIcon}>📱</Text>
          </View>
          <Text style={styles.illustrationText}>Quick & Secure Login</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <Button
            title="Login with QR Code"
            onPress={handleQRLogin}
            variant="primary"
            size="large"
            fullWidth
            icon={<Text style={styles.buttonIcon}>📷</Text>}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            title="Use Traditional Login"
            onPress={() => {}}
            variant="outline"
            size="medium"
            fullWidth
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            🔒 Secured with end-to-end encryption
          </Text>
          <Text style={styles.versionText}>Version 1.0.0</Text>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'space-between',
    paddingTop: height * 0.05,
    paddingBottom: Spacing.xl,
  },
  logoSection: {
    alignItems: 'center',
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: Colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  logoIcon: {
    fontSize: 40,
  },
  appName: {
    fontSize: Typography.fontSizes.xxxl,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  tagline: {
    fontSize: Typography.fontSizes.md,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  welcomeSection: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  welcomeTitle: {
    fontSize: Typography.fontSizes.xxl,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  welcomeSubtitle: {
    fontSize: Typography.fontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  illustrationContainer: {
    alignItems: 'center',
  },
  qrIllustration: {
    width: 120,
    height: 120,
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  qrCorner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: Colors.accent,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    top: 10,
    left: 10,
  },
  qrCornerTopRight: {
    borderLeftWidth: 0,
    borderRightWidth: 3,
    left: undefined,
    right: 10,
  },
  qrCornerBottomLeft: {
    borderTopWidth: 0,
    borderBottomWidth: 3,
    top: undefined,
    bottom: 10,
  },
  qrCornerBottomRight: {
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    top: undefined,
    left: undefined,
    bottom: 10,
    right: 10,
  },
  qrIcon: {
    fontSize: 40,
  },
  illustrationText: {
    marginTop: Spacing.md,
    fontSize: Typography.fontSizes.md,
    color: Colors.textSecondary,
  },
  actionSection: {
    width: '100%',
  },
  buttonIcon: {
    fontSize: 20,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    marginHorizontal: Spacing.md,
    color: Colors.textSecondary,
    fontSize: Typography.fontSizes.sm,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
  },
  versionText: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
});

export default LoginScreen;
