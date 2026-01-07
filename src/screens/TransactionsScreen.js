import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Card } from '../components';
import { Colors, Typography, Spacing, BorderRadius } from '../constants/theme';

const TransactionsScreen = ({ navigation }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [transactions, setTransactions] = useState([
    {
      id: '1',
      type: 'debit',
      description: 'Online Shopping',
      merchant: 'Amazon Singapore',
      amount: -156.80,
      date: '2026-01-07T10:30:00',
      category: 'Shopping',
      status: 'completed',
    },
    {
      id: '2',
      type: 'credit',
      description: 'Salary Deposit',
      merchant: 'Tech Corp Pte Ltd',
      amount: 5500.00,
      date: '2026-01-05T09:00:00',
      category: 'Income',
      status: 'completed',
    },
    {
      id: '3',
      type: 'debit',
      description: 'Grocery Store',
      merchant: 'FairPrice Xtra',
      amount: -89.50,
      date: '2026-01-04T14:20:00',
      category: 'Groceries',
      status: 'completed',
    },
    {
      id: '4',
      type: 'debit',
      description: 'Ride to Office',
      merchant: 'Grab',
      amount: -25.00,
      date: '2026-01-03T08:45:00',
      category: 'Transport',
      status: 'completed',
    },
    {
      id: '5',
      type: 'debit',
      description: 'Electricity Bill',
      merchant: 'SP Services',
      amount: -120.00,
      date: '2026-01-02T00:00:00',
      category: 'Bills',
      status: 'completed',
    },
    {
      id: '6',
      type: 'debit',
      description: 'Coffee',
      merchant: 'Starbucks',
      amount: -8.50,
      date: '2026-01-01T11:00:00',
      category: 'Food',
      status: 'completed',
    },
    {
      id: '7',
      type: 'credit',
      description: 'Refund',
      merchant: 'Lazada',
      amount: 45.00,
      date: '2025-12-30T16:30:00',
      category: 'Shopping',
      status: 'completed',
    },
    {
      id: '8',
      type: 'debit',
      description: 'Mobile Top Up',
      merchant: 'Singtel',
      amount: -30.00,
      date: '2025-12-28T12:00:00',
      category: 'Bills',
      status: 'completed',
    },
  ]);

  // Filter options
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'credit', label: 'Income' },
    { id: 'debit', label: 'Expenses' },
  ];

  // Pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  // Filter transactions
  const filteredTransactions = transactions.filter(t => {
    if (selectedFilter === 'all') return true;
    return t.type === selectedFilter;
  });

  // Group transactions by date
  const groupedTransactions = filteredTransactions.reduce((groups, transaction) => {
    const date = new Date(transaction.date).toLocaleDateString('en-SG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(transaction);
    return groups;
  }, {});

  // Convert to array for FlatList
  const transactionSections = Object.keys(groupedTransactions).map(date => ({
    date,
    data: groupedTransactions[date],
  }));

  // Format currency
  const formatCurrency = (amount) => {
    const formatted = Math.abs(amount).toLocaleString('en-SG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `SGD ${formatted}`;
  };

  // Format time
  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-SG', {
      hour: '2-digit',
      minute: '2-digit',
    });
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

  // Render transaction item
  const renderTransaction = ({ item }) => (
    <TouchableOpacity style={styles.transactionItem}>
      <View style={styles.transactionIcon}>
        <Text style={styles.transactionEmoji}>
          {getCategoryIcon(item.category)}
        </Text>
      </View>
      <View style={styles.transactionDetails}>
        <Text style={styles.transactionDescription}>{item.description}</Text>
        <Text style={styles.transactionMerchant}>{item.merchant}</Text>
        <Text style={styles.transactionTime}>{formatTime(item.date)}</Text>
      </View>
      <View style={styles.transactionAmount}>
        <Text
          style={[
            styles.amountText,
            item.amount > 0 ? styles.amountPositive : styles.amountNegative,
          ]}
        >
          {item.amount > 0 ? '+' : ''}
          {formatCurrency(item.amount)}
        </Text>
        <View style={[
          styles.statusBadge,
          item.status === 'completed' ? styles.statusCompleted : styles.statusPending,
        ]}>
          <Text style={styles.statusText}>
            {item.status === 'completed' ? '✓' : '⏳'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Render section header
  const renderSectionHeader = (date) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionDate}>{date}</Text>
    </View>
  );

  // Render list item (section header + transactions)
  const renderItem = ({ item }) => (
    <View>
      {renderSectionHeader(item.date)}
      <Card style={styles.transactionsCard} contentStyle={styles.cardContent}>
        {item.data.map((transaction, index) => (
          <View key={transaction.id}>
            {renderTransaction({ item: transaction })}
            {index < item.data.length - 1 && (
              <View style={styles.divider} />
            )}
          </View>
        ))}
      </Card>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter.id}
            style={[
              styles.filterTab,
              selectedFilter === filter.id && styles.filterTabActive,
            ]}
            onPress={() => setSelectedFilter(filter.id)}
          >
            <Text
              style={[
                styles.filterText,
                selectedFilter === filter.id && styles.filterTextActive,
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Transactions List */}
      <FlatList
        data={transactionSections}
        renderItem={renderItem}
        keyExtractor={(item) => item.date}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.accent}
            colors={[Colors.accent]}
          />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>No transactions found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  filterTab: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.cardBackground,
  },
  filterTabActive: {
    backgroundColor: Colors.accent,
  },
  filterText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeights.medium,
  },
  filterTextActive: {
    color: Colors.white,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  sectionHeader: {
    paddingVertical: Spacing.md,
  },
  sectionDate: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textSecondary,
  },
  transactionsCard: {
    marginBottom: Spacing.md,
  },
  cardContent: {
    padding: 0,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.backgroundLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  transactionEmoji: {
    fontSize: 22,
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
  transactionTime: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textMuted,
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
  statusBadge: {
    marginTop: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  statusCompleted: {
    backgroundColor: Colors.success + '20',
  },
  statusPending: {
    backgroundColor: Colors.warning + '20',
  },
  statusText: {
    fontSize: 10,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: Spacing.xxl * 2,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: Spacing.md,
  },
  emptyText: {
    fontSize: Typography.fontSizes.lg,
    color: Colors.textSecondary,
  },
});

export default TransactionsScreen;
