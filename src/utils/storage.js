import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@notes_app_data';

export const getNotes = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error reading notes:', e);
    return [];
  }
};

export const saveNote = async (note) => {
  try {
    const currentNotes = await getNotes();
    const updatedNotes = [note, ...currentNotes];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));
    return updatedNotes;
  } catch (e) {
    console.error('Error saving note:', e);
    throw e;
  }
};

export const updateNote = async (updatedNote) => {
  try {
    const currentNotes = await getNotes();
    const newNotes = currentNotes.map((n) =>
      n.id === updatedNote.id ? updatedNote : n
    );
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newNotes));
    return newNotes;
  } catch (e) {
    console.error('Error updating note:', e);
    throw e;
  }
};

export const deleteNote = async (noteId) => {
  try {
    const currentNotes = await getNotes();
    const newNotes = currentNotes.filter((n) => n.id !== noteId);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newNotes));
    return newNotes;
  } catch (e) {
    console.error('Error deleting note:', e);
    throw e;
  }
};

export const clearAll = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Error clearing notes:', e);
  }
};

// ---------- Extended Note Schema ----------
// Note object now includes optional fields: color (string), pinned (boolean), reminder (ISO string)

// ---------- Recent Searches ----------
const RECENT_SEARCHES_KEY = '@notes_recent_searches';
export const saveRecentSearch = async (query) => {
  try {
    const existing = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
    let searches = existing ? JSON.parse(existing) : [];
    // Remove if already exists to avoid duplicates
    searches = searches.filter((q) => q !== query);
    searches.unshift(query);
    if (searches.length > 5) searches = searches.slice(0, 5);
    await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(searches));
  } catch (e) {
    console.error('Error saving recent search:', e);
  }
};

// Clear all recent searches
export const clearRecentSearches = async () => {
  try {
    await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch (e) {
    console.error('Error clearing recent searches:', e);
  }
};

export const getRecentSearches = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error reading recent searches:', e);
    return [];
  }
};

// ---------- Export / Import ----------
export const exportNotes = async () => {
  const notes = await getNotes();
  return JSON.stringify(notes, null, 2);
};

export const importNotes = async (jsonString) => {
  try {
    const notes = JSON.parse(jsonString);
    if (Array.isArray(notes)) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
      return notes;
    }
    throw new Error('Invalid import format');
  } catch (e) {
    console.error('Error importing notes:', e);
    throw e;
  }
};
