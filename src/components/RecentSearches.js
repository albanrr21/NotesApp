import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { theme } from '../utils/theme';

export default function RecentSearches({ searches, onSelect }) {
  if (!searches || searches.length === 0) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {searches.map((term, idx) => (
        <TouchableOpacity
          key={idx}
          style={styles.chip}
          onPress={() => onSelect(term)}
        >
          <Text style={styles.chipText}>{term}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.s,
  },
  content: {
    flexDirection: 'row',
    gap: theme.spacing.s,
  },
  chip: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.s,
    borderRadius: theme.borderRadius.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chipText: {
    color: theme.colors.text,
    fontSize: theme.typography.body.fontSize,
  },
});
