import { StyleSheet, FlatList, View, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCdLibrary } from '../cd-context';

export default function HomeScreen() {
  const router = useRouter();
  const { inventory, borrowed, totalIncome, totalBorrowedAllTime } = useCdLibrary();

  const now = new Date();

  const borrowedWithPenalty = borrowed.map((record) => {
    const due = new Date(record.dueDate);
    const msPerDay = 24 * 60 * 60 * 1000;
    const daysOverdue = Math.max(
      0,
      Math.ceil((now.getTime() - due.getTime()) / msPerDay),
    );
    const currentPenalty = daysOverdue * record.penaltyPerDay;
    return { ...record, currentPenalty };
  });

  return (
    <ThemedView style={styles.screen}>
      <View style={styles.headerBar}>
        <ThemedText type="title">OtoMori</ThemedText>
        <ThemedText>Library Manager</ThemedText>
      </View>

      <View style={styles.heroCard}>
        <View style={styles.heroText}>
          <ThemedText type="title">Welcome to OtoMori</ThemedText>
          <ThemedText>
            Manage your CD inventory, handle checkouts and returns, and track late fees from one
            clean dashboard.
          </ThemedText>
          <View style={styles.heroButtons}>
            <Pressable
              style={styles.primaryButton}
              onPress={() => router.push('/(tabs)/borrow')}
            >
              <ThemedText type="defaultSemiBold">Browse Inventory</ThemedText>
            </Pressable>
            <Pressable
              style={styles.secondaryButton}
              onPress={() => router.push('/(tabs)/return')}
            >
              <ThemedText type="defaultSemiBold">View Loans</ThemedText>
            </Pressable>
          </View>
        </View>
        <Image
          source={require('@/assets/images/otomori-logo.png')}
          style={styles.heroImage}
        />
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryBox}>
          <ThemedText type="subtitle">Total Revenue</ThemedText>
          <ThemedText type="defaultSemiBold">₱{totalIncome.toFixed(2)}</ThemedText>
        </View>
        <View style={styles.summaryBox}>
          <ThemedText type="subtitle">Currently Out</ThemedText>
          <ThemedText type="defaultSemiBold">{borrowed.length}</ThemedText>
        </View>
        <View style={styles.summaryBox}>
          <ThemedText type="subtitle">All-time Loans</ThemedText>
          <ThemedText type="defaultSemiBold">{totalBorrowedAllTime}</ThemedText>
        </View>
      </View>

      <View style={styles.sectionRow}>
        <View style={styles.actionColumn}>
          <View style={styles.rowBetween}>
            <ThemedText type="subtitle">Action Required</ThemedText>
            <Pressable onPress={() => router.push('/(tabs)/history')}>
              <ThemedText type="defaultSemiBold">View All</ThemedText>
            </Pressable>
          </View>
          {borrowedWithPenalty.length === 0 ? (
            <View style={styles.emptyState}>
              <ThemedText type="defaultSemiBold">All caught up!</ThemedText>
              <ThemedText>No active loans right now.</ThemedText>
            </View>
          ) : (
            <FlatList
              data={borrowedWithPenalty}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.loanCard}>
                  <ThemedText type="defaultSemiBold">
                    {item.cdTitle} - {item.cdArtist}
                  </ThemedText>
                  <ThemedText>Borrower: {item.borrowerName}</ThemedText>
                  <ThemedText>
                    Borrowed: {new Date(item.borrowDate).toLocaleDateString()}
                  </ThemedText>
                  <ThemedText>
                    Due: {new Date(item.dueDate).toLocaleDateString()}
                  </ThemedText>
                  <ThemedText>
                    Current penalty: ₱{item.currentPenalty.toFixed(2)}
                  </ThemedText>
                </View>
              )}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          )}
        </View>

        <View style={styles.readyColumn}>
          <ThemedText type="subtitle">Ready to Loan</ThemedText>
          <FlatList
            data={inventory}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.cdCard}>
                <ThemedText type="defaultSemiBold">{item.title}</ThemedText>
                <ThemedText>by {item.artist}</ThemedText>
                <ThemedText>
                  {item.availableCopies} left · {item.totalCopies ?? item.availableCopies} total
                </ThemedText>
                <Pressable
                  style={styles.borrowButton}
                  onPress={() => router.push('/(tabs)/borrow')}
                >
                  <ThemedText type="defaultSemiBold">Borrow</ThemedText>
                </Pressable>
              </View>
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 16,
    gap: 16,
    backgroundColor: '#F5E9DD',
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroCard: {
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#FBE5C8',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroText: {
    flex: 2,
    gap: 8,
  },
  heroButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  primaryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#8B4513',
  },
  secondaryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#D9B38C',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryBox: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#FBE5C8',
  },
  sectionRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 16,
  },
  actionColumn: {
    flex: 2,
    gap: 8,
  },
  readyColumn: {
    flex: 1,
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 4,
  },
  loanCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  cdCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  borrowButton: {
    marginTop: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#8B4513',
  },
  heroImage: {
    flex: 1,
    height: 100,
    resizeMode: 'contain',
  },
  separator: {
    height: 8,
  },
});
