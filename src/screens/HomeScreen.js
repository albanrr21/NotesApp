import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  Share,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { theme } from '../utils/theme';
import { getNotes, saveNote, updateNote, deleteNote, exportNotes, importNotes } from '../utils/storage';
import SearchBar from '../components/SearchBar';
import NoteCard from '../components/NoteCard';
import NoteModal from '../components/NoteModal';

export default function HomeScreen() {
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [importText, setImportText] = useState('');
  const [selectedNote, setSelectedNote] = useState(null);
  const [sortBy, setSortBy] = useState('date'); // date, title

  useEffect(() => {
    loadNotes();
  }, []);

  useEffect(() => {
    filterAndSortNotes();
  }, [searchQuery, notes, sortBy]);

  const loadNotes = async () => {
    const loadedNotes = await getNotes();
    setNotes(loadedNotes);
  };

  const filterAndSortNotes = () => {
    let result = [...notes];

    // Filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (note) =>
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query) ||
          (note.category && note.category.toLowerCase().includes(query))
      );
    }

    // Sort
    result.sort((a, b) => {
      // Pinned always first
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;

      // Then by selected criteria
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      } else {
        // Date (newest first)
        return new Date(b.date) - new Date(a.date);
      }
    });

    setFilteredNotes(result);
  };

  const handleSaveNote = async (noteData) => {
    try {
      if (selectedNote) {
        const updatedNotes = await updateNote(noteData);
        setNotes(updatedNotes);
      } else {
        const updatedNotes = await saveNote(noteData);
        setNotes(updatedNotes);
      }
      setSelectedNote(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to save note');
    }
  };

  const handleDeleteNote = (noteId) => {
    Alert.alert(
      'Delete Note',
      'Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedNotes = await deleteNote(noteId);
            setNotes(updatedNotes);
          },
        },
      ]
    );
  };

  const handleExport = async () => {
    const json = await exportNotes();
    try {
      await Share.share({
        message: json,
        title: 'Notes Backup',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to export notes');
    }
  };

  const handleImport = async () => {
    try {
      const imported = await importNotes(importText);
      setNotes(imported);
      setImportModalVisible(false);
      setImportText('');
      Alert.alert('Success', 'Notes imported successfully');
    } catch (error) {
      Alert.alert('Error', 'Invalid JSON data');
    }
  };

  // Masonry Layout Logic
  const leftColumn = filteredNotes.filter((_, i) => i % 2 === 0);
  const rightColumn = filteredNotes.filter((_, i) => i % 2 !== 0);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background} />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Notes</Text>
          <Text style={styles.noteCount}>{notes.length} notes</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => setSortBy(sortBy === 'date' ? 'title' : 'date')}>
            {sortBy === 'date' ? (
              <Feather name="calendar" size={24} color={theme.colors.text} />
            ) : (
              <MaterialIcons name="sort-by-alpha" size={24} color={theme.colors.text} />
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={handleExport}>
            <Feather name="share" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setImportModalVisible(true)}>
            <Feather name="download" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <SearchBar value={searchQuery} onChangeText={setSearchQuery} onSearch={setSearchQuery} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.masonryContainer}>
          <View style={styles.column}>
            {leftColumn.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onPress={() => {
                  setSelectedNote(note);
                  setModalVisible(true);
                }}
                onDelete={() => handleDeleteNote(note.id)}
              />
            ))}
          </View>
          <View style={styles.column}>
            {rightColumn.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onPress={() => {
                  setSelectedNote(note);
                  setModalVisible(true);
                }}
                onDelete={() => handleDeleteNote(note.id)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => {
        setSelectedNote(null);
        setModalVisible(true);
      }}>
        <Feather name="plus" size={32} color="#000" />
      </TouchableOpacity>

      <NoteModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setSelectedNote(null);
        }}
        onSave={handleSaveNote}
        note={selectedNote}
      />

      {/* Import Modal */}
      <Modal
        visible={importModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setImportModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
          style={styles.importModalContainer}
        >
          <View style={styles.importModalContent}>
            <Text style={styles.importTitle}>Import Notes</Text>
            <Text style={styles.importSubtitle}>Paste your JSON backup here:</Text>
            <TextInput
              style={styles.importInput}
              multiline
              value={importText}
              onChangeText={setImportText}
              placeholderTextColor={theme.colors.textSecondary}
              placeholder='[{"id":"1", "title":"..."}]'
            />
            <View style={styles.importButtons}>
              <TouchableOpacity onPress={() => setImportModalVisible(false)} style={styles.cancelButton}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleImport} style={styles.importButton}>
                <Text style={[styles.buttonText, { color: '#000' }]}>Import</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.m,
    paddingTop: theme.spacing.l,
    paddingBottom: theme.spacing.m,
  },
  headerTitle: {
    ...theme.typography.header,
    fontSize: 32,
  },
  noteCount: {
    ...theme.typography.caption,
  },
  headerActions: {
    flexDirection: 'row',
    gap: theme.spacing.m,
  },
  actionIcon: {
    fontSize: 24,
  },
  scrollContent: {
    padding: theme.spacing.s,
  },
  masonryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  column: {
    flex: 1,
    marginHorizontal: theme.spacing.s / 2,
  },
  fab: {
    position: 'absolute',
    bottom: theme.spacing.l,
    right: theme.spacing.l,
    backgroundColor: theme.colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabText: {
    fontSize: 32,
    color: '#000',
    fontWeight: 'bold',
  },
  importModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    padding: theme.spacing.l,
  },
  importModalContent: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.l,
    padding: theme.spacing.l,
    maxHeight: '80%',
  },
  importTitle: {
    ...theme.typography.header,
    marginBottom: theme.spacing.s,
    textAlign: 'center',
  },
  importSubtitle: {
    ...theme.typography.body,
    marginBottom: theme.spacing.m,
    textAlign: 'center',
  },
  importInput: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.m,
    padding: theme.spacing.m,
    color: theme.colors.text,
    height: 200,
    textAlignVertical: 'top',
    marginBottom: theme.spacing.l,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  importButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.m,
  },
  cancelButton: {
    flex: 1,
    padding: theme.spacing.m,
    borderRadius: theme.borderRadius.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  importButton: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.m,
    borderRadius: theme.borderRadius.m,
    alignItems: 'center',
  },
  buttonText: {
    color: theme.colors.text,
    fontWeight: 'bold',
  },
});
