import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCdLibrary } from '../cd-context';

type Filter = 'all' | 'active' | 'overdue' | 'returned';

export default function HistoryScreen() {
  const { history: rawHistory } = useCdLibrary();
  const history = rawHistory ?? [];
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(
    () => {
      const now = new Date();
      return history.filter((item) => {
        const due = new Date(item.dueDate);
        const isReturned = !!item.returnDate;
        const isOverdue = !isReturned && now > due;
        if (filter === 'active') return !isReturned;
        if (filter === 'overdue') return isOverdue;
        if (filter === 'returned') return isReturned;
        return true;
      });
    },
    [history, filter],
  );

  const renderFilterButton = (value: Filter, label: string) => (
    <Pressable
      key={value}
      style={[styles.filterButton, filter === value && styles.filterButtonActive]}
      onPress={() => setFilter(value)}
    >
      <ThemedText type="defaultSemiBold">{label}</ThemedText>
    </Pressable>
  );

  return (
    <ThemedView style={styles.screen}>
      <ThemedText type="title">Activity Log</ThemedText>
      <ThemedText>Complete history of checkouts and returns.</ThemedText>

      <View style={styles.filterRow}>
        {renderFilterButton('all', 'All Logs')}
        {renderFilterButton('active', 'Active')}
        {renderFilterButton('overdue', 'Overdue')}
        {renderFilterButton('returned', 'Returned')}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const due = new Date(item.dueDate);
          const returned = item.returnDate ? new Date(item.returnDate) : undefined;
          const isReturned = !!returned;
          const now = new Date();
          const isOverdue = !isReturned && now > due;
          const badgeText = isReturned ? 'Returned' : isOverdue ? 'Overdue' : 'Active Loan';

          return (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <ThemedText type="defaultSemiBold">{item.cdTitle}</ThemedText>
                <ThemedText>{badgeText}</ThemedText>
              </View>
              <ThemedText>by {item.cdArtist}</ThemedText>
              <View style={styles.row}>
                <ThemedText>Borrower: {item.borrowerName}</ThemedText>
              </View>
              <View style={styles.row}>
                <ThemedText>
                  Borrowed: {new Date(item.borrowDate).toLocaleDateString()}
                </ThemedText>
                <ThemedText>Due: {due.toLocaleDateString()}</ThemedText>
              </View>
              {returned && (
                <View style={styles.row}>
                  <ThemedText>Returned: {returned.toLocaleDateString()}</ThemedText>
                </View>
              )}
              <ThemedText>
                Penalty:{' '}
                {item.penalty > 0
                  ? `₱${item.penalty.toFixed(2)}`
                  : 'None'}
              </ThemedText>
            </View>
          );
        }}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 8,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterButtonActive: {
    backgroundColor: '#8B4513',
  },
  card: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#F5E9DD',
    gap: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  separator: {
    height: 8,
  },
});

