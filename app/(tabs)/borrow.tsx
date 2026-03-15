import { useState } from 'react';
import { Alert, Button, FlatList, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCdLibrary } from '../cd-context';

export default function BorrowScreen() {
  const { inventory, borrowCd } = useCdLibrary();
  const [borrowerName, setBorrowerName] = useState('');

  const handleBorrow = async (cdId: string) => {
    if (!borrowerName.trim()) {
      Alert.alert('Missing name', 'Please enter the borrower name first.');
      return;
    }
    const error = await borrowCd(cdId, borrowerName.trim());
    if (error) {
      Alert.alert('Borrow CD', error);
      return;
    }
    Alert.alert('Borrow CD', 'Borrow recorded successfully.');
    setBorrowerName('');
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Borrow a CD</ThemedText>

      <ThemedText type="defaultSemiBold">Borrower name</ThemedText>
      <TextInput
        style={styles.input}
        placeholder="Enter borrower name"
        value={borrowerName}
        onChangeText={setBorrowerName}
      />

      <ThemedText type="subtitle" style={styles.sectionTitle}>
        Select a CD to borrow
      </ThemedText>

      <FlatList
        data={inventory}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const disabled = item.availableCopies <= 0;
          return (
            <View style={styles.cdRow}>
              <ThemedText type="defaultSemiBold">
                {item.title} - {item.artist}
              </ThemedText>
              <ThemedText>Available: {item.availableCopies}</ThemedText>
              <Button
                title={disabled ? 'CD not available' : 'Borrow'}
                onPress={() => handleBorrow(item.id)}
                disabled={disabled}
                color="#8B4513"
              />
            </View>
          );
        }}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 8,
  },
  cdRow: {
    paddingVertical: 8,
    gap: 4,
  },
  separator: {
    height: 1,
    opacity: 0.2,
  },
});


