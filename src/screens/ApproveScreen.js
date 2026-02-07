/**
 * ApproveScreen - 2FA Approval with Diagnostics Panel
 * 
 * This screen:
 * 1. Shows the challenge details from the scanned QR code
 * 2. Sends the approval request with X-Device-Id header
 * 3. Displays detailed debug diagnostics (dev mode only)
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import { approve2FA, getDiagnosticsInfo } from '../services/apiClient';
import { clearStorage } from '../services/storage';
import { API_BASE_URL, DEBUG_MODE } from '../config/api';

export default function ApproveScreen({ route, navigation }) {
  const { challengeId } = route.params;
  const [isLoading, setIsLoading] = useState(false);
  const [diagnostics, setDiagnostics] = useState(null);
  const [lastError, setLastError] = useState(null);

  useEffect(() => {
    loadDiagnostics();
  }, []);

  const loadDiagnostics = async () => {
    try {
      const info = await getDiagnosticsInfo();
      // Add challenge ID to diagnostics
      setDiagnostics({
        ...info,
        challengeId,
      });
      
      console.log('🔍 [APPROVE] Diagnostics loaded:', {
        baseUrl: info.baseUrl,
        deviceId: info.deviceId,
        tokenPresent: info.tokenPresent,
        tokenPreview: info.tokenPreview,
        tokenUserId: info.tokenUserId,
        tokenEmail: info.tokenEmail,
        challengeId,
      });
    } catch (error) {
      console.error('❌ [APPROVE] Error loading diagnostics:', error);
    }
  };

  const handleApprove = async () => {
    setIsLoading(true);
    setLastError(null);
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔐 [APPROVE] Starting 2FA approval');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 Challenge ID:', challengeId);
    console.log('🆔 Device ID:', diagnostics?.deviceId || 'Loading...');
    console.log('🔗 Base URL:', API_BASE_URL);
    console.log('🔐 Token present:', diagnostics?.tokenPresent ? 'YES' : 'NO');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    try {
      // Call the approve2FA API (uses ApiClient with auto-injected headers)
      const result = await approve2FA(challengeId);
      
      console.log('✅ [APPROVE] 2FA approved successfully:', result);
      
      // Show success message and navigate back
      Alert.alert(
        '✅ 2FA Approved',
        'Login approved successfully!\n\nReturn to your browser to continue.',
        [
          {
            text: 'Done',
            onPress: () => navigation.navigate('Home'),
          },
        ]
      );
    } catch (error) {
      console.error('❌ [APPROVE] Error approving 2FA:', error.message);
      setLastError(error.message);
      
      // Check if it's an authentication error (401)
      if (
        error.message.includes('Authentication') ||
        error.message.includes('401') ||
        error.message.includes('Session expired') ||
        error.message.includes('login again')
      ) {
        Alert.alert(
          'Session Expired',
          'Your session has expired. Please login again.',
          [
            {
              text: 'OK',
              onPress: async () => {
                await clearStorage();
                navigation.replace('Login');
              },
            },
          ]
        );
      } else {
        // Show the backend error message
        Alert.alert(
          'Approval Failed',
          `${error.message}\n\nCheck the diagnostics panel for details.`,
          [
            {
              text: 'Retry',
              onPress: handleApprove,
            },
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Approval',
      'Are you sure you want to cancel this 2FA approval?',
      [
        { text: 'No', style: 'cancel' },
        { text: 'Yes', onPress: () => navigation.goBack() },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Main Content */}
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🔐</Text>
        </View>

        <Text style={styles.title}>Approve Login Attempt</Text>

        <Text style={styles.description}>
          A login attempt is requesting 2FA approval from your browser.
        </Text>

        {/* Challenge Info Box */}
        <View style={styles.challengeBox}>
          <Text style={styles.challengeLabel}>Challenge ID:</Text>
          <Text style={styles.challengeId}>{challengeId}</Text>
        </View>

        {/* Warning */}
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>
            ⚠️ Only approve if you initiated this login attempt
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.approveButton, isLoading && styles.disabledButton]}
            onPress={handleApprove}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.approveButtonText}>✓ Approve</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.cancelButton, isLoading && styles.disabledButton]}
            onPress={handleCancel}
            disabled={isLoading}
          >
            <Text style={styles.cancelButtonText}>✕ Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Diagnostics Panel (DEV ONLY) */}
      {DEBUG_MODE && (
        <View style={styles.diagnosticsBox}>
          <Text style={styles.diagnosticsTitle}>🔧 DIAGNOSTICS (Debug Mode)</Text>
          
          <View style={styles.diagSection}>
            <Text style={styles.diagSectionTitle}>Request Info</Text>
            <DiagRow label="Base URL" value={diagnostics?.baseUrl || API_BASE_URL} />
            <DiagRow label="Endpoint" value="/api/qr-2fa/approve" />
            <DiagRow label="Challenge ID" value={challengeId} highlight />
          </View>

          <View style={styles.diagSection}>
            <Text style={styles.diagSectionTitle}>Device Info</Text>
            <DiagRow label="Device ID" value={diagnostics?.deviceId || 'Loading...'} highlight />
            <DiagRow label="Platform" value={diagnostics?.devicePlatform || Platform.OS} />
            <DiagRow label="Device Name" value={diagnostics?.deviceName || 'Unknown'} />
          </View>

          <View style={styles.diagSection}>
            <Text style={styles.diagSectionTitle}>Auth Info</Text>
            <DiagRow 
              label="Token Present" 
              value={diagnostics?.tokenPresent ? '✅ YES' : '❌ NO'} 
              highlight={!diagnostics?.tokenPresent}
              isError={!diagnostics?.tokenPresent}
            />
            <DiagRow label="Token Preview" value={diagnostics?.tokenPreview || 'N/A'} />
            <DiagRow label="User ID (sub)" value={diagnostics?.tokenUserId || 'NOT FOUND'} />
            <DiagRow label="Email" value={diagnostics?.tokenEmail || 'NOT FOUND'} />
          </View>

          <View style={styles.diagSection}>
            <Text style={styles.diagSectionTitle}>Headers Sent</Text>
            <DiagRow label="X-Device-Id" value={diagnostics?.deviceId ? '✅ Attached' : '❌ Missing'} />
            <DiagRow label="Authorization" value={diagnostics?.tokenPresent ? '✅ Attached' : '❌ Missing'} />
          </View>

          {lastError && (
            <View style={[styles.diagSection, styles.errorSection]}>
              <Text style={styles.diagSectionTitle}>⚠️ Last Error</Text>
              <Text style={styles.errorText}>{lastError}</Text>
            </View>
          )}

          <TouchableOpacity onPress={loadDiagnostics} style={styles.refreshBtn}>
            <Text style={styles.refreshText}>🔄 Refresh Diagnostics</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

// Helper component for diagnostic rows
const DiagRow = ({ label, value, highlight = false, isError = false }) => (
  <View style={styles.diagRow}>
    <Text style={styles.diagLabel}>{label}:</Text>
    <Text 
      style={[
        styles.diagValue, 
        highlight && styles.diagHighlight,
        isError && styles.diagError,
      ]}
      numberOfLines={1}
      ellipsizeMode="middle"
    >
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101F37',
  },
  contentContainer: {
    paddingBottom: 40,
  },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 24,
  },
  icon: {
    fontSize: 64,
  },
  title: {
    color: '#E5E5E5',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    color: '#888',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  challengeBox: {
    backgroundColor: '#1a2d47',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2a3d57',
  },
  challengeLabel: {
    color: '#888',
    fontSize: 12,
    marginBottom: 8,
  },
  challengeId: {
    color: '#C8B59A',
    fontSize: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    letterSpacing: 0.5,
  },
  warningBox: {
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
    borderRadius: 8,
    padding: 12,
    width: '100%',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.3)',
  },
  warningText: {
    color: '#ffc107',
    fontSize: 14,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  approveButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  approveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#666',
  },
  cancelButtonText: {
    color: '#888',
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.6,
  },
  // Diagnostics Panel Styles
  diagnosticsBox: {
    margin: 16,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(200, 181, 154, 0.3)',
  },
  diagnosticsTitle: {
    color: '#C8B59A',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  diagSection: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  diagSectionTitle: {
    color: '#888',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  diagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  diagLabel: {
    color: '#666',
    fontSize: 12,
    flex: 1,
  },
  diagValue: {
    color: '#888',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    flex: 2,
    textAlign: 'right',
  },
  diagHighlight: {
    color: '#C8B59A',
  },
  diagError: {
    color: '#ff6b6b',
  },
  errorSection: {
    backgroundColor: 'rgba(255, 0, 0, 0.1)',
    borderRadius: 8,
    padding: 12,
    borderBottomWidth: 0,
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  refreshBtn: {
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
  },
  refreshText: {
    color: '#C8B59A',
    fontSize: 14,
  },
});
