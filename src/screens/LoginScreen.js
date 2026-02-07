/**
 * LoginScreen - Mobile login with email and password
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { login } from '../services/auth';
import { getOrCreateDeviceId } from '../services/deviceId';
import { API_BASE_URL, DEBUG_MODE } from '../config/api';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [deviceId, setDeviceId] = useState('');

  useEffect(() => {
    // Initialize device ID on mount
    initDeviceId();
  }, []);

  const initDeviceId = async () => {
    try {
      const id = await getOrCreateDeviceId();
      setDeviceId(id);
      console.log('🆔 [LOGIN SCREEN] Device ID ready:', id);
    } catch (error) {
      console.error('❌ [LOGIN SCREEN] Failed to get device ID:', error);
    }
  };

  const handleLogin = async () => {
    // Validate inputs
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }

    if (!password.trim()) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }

    setLoading(true);
    try {
      console.log('🔐 [LOGIN SCREEN] Attempting login...');
      
      // Call auth service login
      await login(email.trim(), password);
      
      console.log('✅ [LOGIN SCREEN] Login successful, navigating to Home');
      
      // Navigate to Home screen
      navigation.replace('Home');
      
    } catch (error) {
      console.error('❌ [LOGIN SCREEN] Login error:', error);
      
      let errorMessage = error.message;
      if (error.message === '401' || error.message.includes('401')) {
        errorMessage = 'Invalid email or password';
      }
      
      Alert.alert('Login Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <Text style={styles.title}>🏦 Bank Login</Text>
        <Text style={styles.subtitle}>2FA Mobile Authenticator</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#888"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#888"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={handleLogin}
        />
        
        <TouchableOpacity
          style={[styles.loginButton, loading && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginButtonText}>Login</Text>
          )}
        </TouchableOpacity>

        {/* Debug Info (dev only) */}
        {DEBUG_MODE && (
          <View style={styles.debugBox}>
            <Text style={styles.debugTitle}>🔧 Debug Info</Text>
            <Text style={styles.debugText}>API: {API_BASE_URL}</Text>
            <Text style={styles.debugText}>Device ID: {deviceId ? deviceId.substring(0, 8) + '...' : 'Loading...'}</Text>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101F37',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: '#E5E5E5',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: '#888',
    fontSize: 16,
    marginBottom: 40,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#1a2d47',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    color: '#E5E5E5',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#2a3d57',
  },
  loginButton: {
    backgroundColor: '#C8B59A',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: '#101F37',
    fontSize: 18,
    fontWeight: 'bold',
  },
  debugBox: {
    marginTop: 40,
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
  },
  debugTitle: {
    color: '#C8B59A',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  debugText: {
    color: '#888',
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});
