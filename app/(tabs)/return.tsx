import { Alert, Button, FlatList, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCdLibrary } from '../cd-context';

export default function ReturnScreen() {
  const { borrowed, returnCd } = useCdLibrary();

  const handleReturn = async (borrowId: string) => {
    const { penalty } = await returnCd(borrowId);
    if (penalty > 0) {
      Alert.alert('Return CD', `CD returned. Penalty: PHP ${penalty.toFixed(2)}`);
    } else {
      Alert.alert('Return CD', 'CD returned on time. No penalty.');
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Return a CD</ThemedText>

      {borrowed.length === 0 ? (
        <ThemedText>No CDs are currently borrowed.</ThemedText>
      ) : (
        <FlatList
          data={borrowed}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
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
              <Button title="Return" onPress={() => handleReturn(item.id)} color="#8B4513" />
            </View>
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  row: {
    paddingVertical: 8,
    gap: 4,
  },
  separator: {
    height: 1,
    opacity: 0.2,
  },
});


