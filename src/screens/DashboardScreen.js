import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Card, Button, LoadingOverlay, AlertModal } from '../components';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../constants/theme';
import ApiService from '../services/api';

const { width } = Dimensions.get('window');

const DashboardScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState([
    {
      id: '1',
      type: 'debit',
      description: 'Online Shopping',
      merchant: 'Amazon Singapore',
      amount: -156.80,
      date: '2026-01-07',
      category: 'Shopping',
    },
    {
      id: '2',
      type: 'credit',
      description: 'Salary Deposit',
      merchant: 'Tech Corp Pte Ltd',
      amount: 5500.00,
      date: '2026-01-05',
      category: 'Income',
    },
    {
      id: '3',
      type: 'debit',
      description: 'Grocery Store',
      merchant: 'FairPrice',
      amount: -89.50,
      date: '2026-01-04',
      category: 'Groceries',
    },
    {
      id: '4',
      type: 'debit',
      description: 'Transport',
      merchant: 'Grab',
      amount: -25.00,
      date: '2026-01-03',
      category: 'Transport',
    },
  ]);

  // Quick action items
  const quickActions = [
    { id: 'transfer', icon: '💸', label: 'Transfer' },
    { id: 'pay', icon: '💳', label: 'Pay Bills' },
    { id: 'topup', icon: '📱', label: 'Top Up' },
    { id: 'more', icon: '⋯', label: 'More' },
  ];

  // Pull to refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // Fetch latest data
      // const response = await ApiService.getTransactions(5);
      // if (response.success) {
      //   setRecentTransactions(response.data.transactions);
      // }
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Handle logout
  const handleLogout = async () => {
    setShowLogoutConfirm(false);
    setIsLoggingOut(true);

    try {
      // Invalidate session on backend
      await ApiService.logout();
      
      // Clear local session
      await logout();
      
      // Navigate to login
      navigation.replace('Login');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Format currency
  const formatCurrency = (amount, currency = 'SGD') => {
    const formatted = Math.abs(amount).toLocaleString('en-SG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${currency} ${formatted}`;
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    const icons = {
      Shopping: '🛍️',
      Income: '💰',
      Groceries: '🛒',
      Transport: '🚗',
      Food: '🍔',
      Entertainment: '🎬',
      Bills: '📄',
      default: '💳',
    };
    return icons[category] || icons.default;
  };

  // Get greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.accent}
            colors={[Colors.accent]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>{getGreeting()},</Text>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => navigation.navigate('Profile')}
            >
              <Text style={styles.profileIcon}>👤</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={() => setShowLogoutConfirm(true)}
            >
              <Text style={styles.logoutIcon}>🚪</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Account Balance Card */}
        <Card style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <Text style={styles.accountNumber}>
              Account: {user?.accountNumber || '****0000'}
            </Text>
          </View>
          <Text style={styles.balanceAmount}>
            {formatCurrency(user?.balance || 0, user?.currency)}
          </Text>
          <View style={styles.balanceFooter}>
            <View style={styles.balanceChange}>
              <Text style={styles.changeIcon}>📈</Text>
              <Text style={styles.changeText}>+2.5% this month</Text>
            </View>
            <Text style={styles.lastUpdated}>Updated just now</Text>
          </View>
        </Card>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.quickActionItem}
                activeOpacity={0.7}
              >
                <View style={styles.quickActionIcon}>
                  <Text style={styles.quickActionEmoji}>{action.icon}</Text>
                </View>
                <Text style={styles.quickActionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Transactions')}
            >
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          <Card style={styles.transactionsCard} contentStyle={styles.transactionsContent}>
            {recentTransactions.map((transaction, index) => (
              <View key={transaction.id}>
                <TouchableOpacity style={styles.transactionItem}>
                  <View style={styles.transactionIcon}>
                    <Text style={styles.transactionEmoji}>
                      {getCategoryIcon(transaction.category)}
                    </Text>
                  </View>
                  <View style={styles.transactionDetails}>
                    <Text style={styles.transactionDescription}>
                      {transaction.description}
                    </Text>
                    <Text style={styles.transactionMerchant}>
                      {transaction.merchant}
                    </Text>
                  </View>
                  <View style={styles.transactionAmount}>
                    <Text
                      style={[
                        styles.amountText,
                        transaction.amount > 0
                          ? styles.amountPositive
                          : styles.amountNegative,
                      ]}
                    >
                      {transaction.amount > 0 ? '+' : ''}
                      {formatCurrency(transaction.amount)}
                    </Text>
                    <Text style={styles.transactionDate}>
                      {new Date(transaction.date).toLocaleDateString('en-SG', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </Text>
                  </View>
                </TouchableOpacity>
                {index < recentTransactions.length - 1 && (
                  <View style={styles.transactionDivider} />
                )}
              </View>
            ))}
          </Card>
        </View>

        {/* Security Notice */}
        <View style={styles.securityNotice}>
          <Text style={styles.securityIcon}>🔒</Text>
          <Text style={styles.securityText}>
            Your session is secured with end-to-end encryption
          </Text>
        </View>
      </ScrollView>

      {/* Loading overlay */}
      <LoadingOverlay visible={isLoggingOut} message="Logging out..." />

      {/* Logout confirmation */}
      <AlertModal
        visible={showLogoutConfirm}
        type="warning"
        title="Logout"
        message="Are you sure you want to logout? You'll need to scan a new QR code to login again."
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
        confirmText="Logout"
        cancelText="Cancel"
        showCancel
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: Typography.fontSizes.md,
    color: Colors.textSecondary,
  },
  userName: {
    fontSize: Typography.fontSizes.xxl,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  headerRight: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIcon: {
    fontSize: 20,
  },
  logoutIcon: {
    fontSize: 20,
  },
  balanceCard: {
    marginTop: Spacing.sm,
    padding: Spacing.lg,
    backgroundColor: Colors.accent,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  balanceLabel: {
    fontSize: Typography.fontSizes.md,
    color: Colors.white,
    opacity: 0.9,
  },
  accountNumber: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.white,
    opacity: 0.7,
  },
  balanceAmount: {
    fontSize: Typography.fontSizes.display,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.white,
    marginVertical: Spacing.sm,
  },
  balanceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  balanceChange: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  changeIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  changeText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.successLight,
  },
  lastUpdated: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.white,
    opacity: 0.7,
  },
  section: {
    marginTop: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  seeAllText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.accent,
    fontWeight: Typography.fontWeights.medium,
    marginBottom: Spacing.md,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionItem: {
    alignItems: 'center',
    width: (width - Spacing.md * 2 - Spacing.md * 3) / 4,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: Colors.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    ...Shadows.small,
  },
  quickActionEmoji: {
    fontSize: 24,
  },
  quickActionLabel: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  transactionsCard: {
    marginTop: 0,
  },
  transactionsContent: {
    padding: 0,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.backgroundLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  transactionEmoji: {
    fontSize: 20,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.medium,
    color: Colors.textPrimary,
  },
  transactionMerchant: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.semibold,
  },
  amountPositive: {
    color: Colors.success,
  },
  amountNegative: {
    color: Colors.textPrimary,
  },
  transactionDate: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  transactionDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xl,
    padding: Spacing.md,
  },
  securityIcon: {
    fontSize: 16,
    marginRight: Spacing.sm,
  },
  securityText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textMuted,
  },
});

export default DashboardScreen;
