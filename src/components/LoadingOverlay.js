import React from 'react';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { Colors, Typography } from '../constants/theme';

const LoadingOverlay = ({ 
  visible = false, 
  message = 'Loading...', 
  transparent = false 
}) => {
  if (!visible) return null;

  return (
    <View style={[
      styles.container, 
      transparent && styles.transparentContainer
    ]}>
      <View style={styles.loaderBox}>
        <ActivityIndicator size="large" color={Colors.accent} />
        {message && <Text style={styles.message}>{message}</Text>}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  transparentContainer: {
    backgroundColor: Colors.overlayLight,
  },
  loaderBox: {
    backgroundColor: Colors.cardBackground,
    paddingVertical: 30,
    paddingHorizontal: 40,
    borderRadius: 16,
    alignItems: 'center',
    minWidth: 150,
  },
  message: {
    marginTop: 16,
    color: Colors.textPrimary,
    fontSize: Typography.fontSizes.md,
    textAlign: 'center',
  },
});

export default LoadingOverlay;
