import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCdLibrary } from '../cd-context';

export default function InventoryScreen() {
  const { inventory, addCd, deleteCd } = useCdLibrary();
  const [search, setSearch] = useState('');
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [copies, setCopies] = useState('');

  const filtered = useMemo(
    () =>
      inventory.filter((cd) => {
        const q = search.toLowerCase();
        return (
          !q ||
          cd.title.toLowerCase().includes(q) ||
          cd.artist.toLowerCase().includes(q)
        );
      }),
    [inventory, search],
  );

  const totalDiscs = inventory.reduce((sum, cd) => sum + cd.totalCopies, 0);

  const handleAdd = async () => {
    const n = Number(copies);
    if (!title.trim() || !artist.trim() || !Number.isFinite(n) || n <= 0) {
      Alert.alert('Add CD', 'Please enter title, artist, and a positive number of copies.');
      return;
    }
    await addCd(title.trim(), artist.trim(), n);
    setTitle('');
    setArtist('');
    setCopies('');
  };

  const confirmDelete = (id: string, name: string) => {
    Alert.alert('Delete CD', `Delete "${name}" from inventory?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteCd(id),
      },
    ]);
  };

  return (
    <ThemedView style={styles.screen}>
      <ThemedText type="title">Inventory Master</ThemedText>
      <ThemedText>Manage and monitor all your CDs.</ThemedText>

      <View style={styles.rowBetween}>
        <ThemedText type="defaultSemiBold">Total discs: {totalDiscs}</ThemedText>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Search by title or artist..."
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          placeholder="Title"
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={styles.input}
          placeholder="Artist"
          value={artist}
          onChangeText={setArtist}
        />
        <TextInput
          style={styles.input}
          placeholder="Copies"
          keyboardType="number-pad"
          value={copies}
          onChangeText={setCopies}
        />
        <Pressable style={styles.addButton} onPress={handleAdd}>
          <ThemedText type="defaultSemiBold">Add New CD</ThemedText>
        </Pressable>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <ThemedText type="defaultSemiBold">{item.title}</ThemedText>
            <ThemedText>by {item.artist}</ThemedText>
            <ThemedText>
              {item.availableCopies > 0
                ? `${item.availableCopies} left · ${item.totalCopies} total`
                : 'CD not available'}
            </ThemedText>
            <Pressable
              style={styles.deleteButton}
              onPress={() => confirmDelete(item.id, item.title)}
            >
              <ThemedText type="defaultSemiBold">Delete</ThemedText>
            </Pressable>
          </View>
        )}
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
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  searchRow: {
    marginTop: 8,
    marginBottom: 8,
  },
  addRow: {
    gap: 8,
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addButton: {
    backgroundColor: '#8B4513',
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: 'center',
  },
  card: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#F5E9DD',
    gap: 4,
  },
  deleteButton: {
    marginTop: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#8B4513',
  },
  separator: {
    height: 8,
  },
});

