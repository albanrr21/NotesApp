import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, useWindowDimensions } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import RenderHtml from 'react-native-render-html';
import { theme } from '../utils/theme';

export default function NoteCard({ note, onPress, onDelete, onPin }) {
  const { width } = useWindowDimensions();
  const hasColor = note.color && theme.noteColors[note.color];
  const backgroundColor = hasColor ? theme.noteColors[note.color] : theme.colors.card;
  const textColor = hasColor ? '#000000' : theme.colors.text;
  const secondaryTextColor = hasColor ? 'rgba(0,0,0,0.6)' : theme.colors.textSecondary;

  const renderRightActions = (progress, dragX) => {
    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <TouchableOpacity onPress={onDelete} style={styles.deleteAction}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <Feather name="trash-2" size={24} color="white" />
        </Animated.View>
      </TouchableOpacity>
    );
  };

  const tagsStyles = {
    body: {
      color: secondaryTextColor,
      fontSize: 14,
      lineHeight: 20,
      margin: 0,
      padding: 0,
    },
    p: {
      margin: 0,
      marginBottom: 4,
    },
    ul: {
      marginTop: 4,
      marginBottom: 4,
      paddingLeft: 20,
    },
    ol: {
      marginTop: 4,
      marginBottom: 4,
      paddingLeft: 20,
    },
    li: {
      marginBottom: 2,
    },
    b: {
      fontWeight: 'bold',
    },
    i: {
      fontStyle: 'italic',
    },
  };

  return (
    <View style={styles.container}>
      <Swipeable renderRightActions={renderRightActions}>
        <TouchableOpacity
          style={[styles.card, { backgroundColor }]}
          onPress={onPress}
          activeOpacity={0.8}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: textColor }]} numberOfLines={1}>
              {note.title}
            </Text>
            {note.pinned && <MaterialCommunityIcons name="pin" size={16} color={textColor} />}
          </View>
          
          <View style={styles.contentContainer}>
            <RenderHtml
              contentWidth={width - 60} // Approximate width minus padding/margins
              source={{ html: note.content || '' }}
              tagsStyles={tagsStyles}
              defaultTextProps={{ numberOfLines: 6 }} // This might not work on all tags, but good to have
            />
          </View>

          <View style={styles.footer}>
            <Text style={[styles.date, { color: secondaryTextColor }]}>
              {new Date(note.date).toLocaleDateString()}
            </Text>
            {note.category && (
              <View style={[styles.badge, hasColor && { backgroundColor: 'rgba(0,0,0,0.1)' }]}>
                <Text style={[styles.badgeText, hasColor && { color: '#000' }]}>
                  {note.category}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Swipeable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.m,
  },
  card: {
    borderRadius: theme.borderRadius.m,
    padding: theme.spacing.m,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.s,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginRight: theme.spacing.s,
  },
  contentContainer: {
    marginBottom: theme.spacing.m,
    maxHeight: 150, // Limit height for preview
    overflow: 'hidden',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 12,
  },
  badge: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.s,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.s,
  },
  badgeText: {
    color: '#000',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  deleteAction: {
    backgroundColor: theme.colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    height: '100%',
    borderRadius: theme.borderRadius.m,
  },
});
