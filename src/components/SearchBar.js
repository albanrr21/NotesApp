import React, { useEffect, useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../utils/theme';
import RecentSearches from './RecentSearches';
import { getRecentSearches, saveRecentSearch, clearRecentSearches } from '../utils/storage';
import { Feather } from '@expo/vector-icons';

export default function SearchBar({ value, onChangeText, onSearch }) {
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    const loadRecent = async () => {
      const searches = await getRecentSearches();
      setRecent(searches);
    };
    loadRecent();
  }, []);

  const handleSubmit = (text) => {
    if (text && text.trim()) {
      saveRecentSearch(text.trim());
      if (onSearch) onSearch(text.trim());
    }
  };

  return (
    <View style={styles.container}>
      {/* Recent searches with clear button */}
      <View style={styles.recentContainer}>
        <RecentSearches searches={recent} onSelect={(term) => {
          onChangeText(term);
          handleSubmit(term);
        }} />
        {recent.length > 0 && (
          <TouchableOpacity onPress={async () => {
            await clearRecentSearches();
            setRecent([]);
          }} style={styles.clearRecentBtn}>
            <Feather name="x" size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      {/* Search input with clear text button */}
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          placeholder="Search notes..."
          placeholderTextColor={theme.colors.textSecondary}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={(e) => handleSubmit(e.nativeEvent.text)}
        />
        {value.length > 0 && (
          <TouchableOpacity onPress={() => onChangeText('')} style={styles.clearInputBtn}>
            <Feather name="x" size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.s,
    backgroundColor: theme.colors.background,
  },
  recentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.s,
  },
  clearRecentBtn: {
    marginLeft: theme.spacing.s,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.l,
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.s,
    color: theme.colors.text,
    fontSize: theme.typography.body.fontSize,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  clearInputBtn: {
    position: 'absolute',
    right: theme.spacing.m,
  },
  // other existing styles can be added here if needed
});
