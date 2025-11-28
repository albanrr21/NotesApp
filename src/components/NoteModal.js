import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Modal,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../utils/theme';
import { scheduleNotification } from '../utils/notifications';

const CATEGORIES = ['Personal', 'Work', 'Ideas', 'Todo', 'Other'];
const COLORS = Object.keys(theme.noteColors);

export default function NoteModal({ visible, onClose, onSave, note }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Personal');
  const [color, setColor] = useState(null);
  const [pinned, setPinned] = useState(false);
  const [editorLoaded, setEditorLoaded] = useState(false);
  const richText = useRef();

  // Derived colors
  const textColor = color ? '#000000' : theme.colors.text;
  const placeholderColor = color ? 'rgba(0,0,0,0.5)' : theme.colors.textSecondary;
  const iconColor = color ? '#000000' : theme.colors.text;
  const backgroundColor = color ? theme.noteColors[color] : theme.colors.surface;

  useEffect(() => {
    if (visible) {
      if (note) {
        setTitle(note.title);
        setContent(note.content);
        setCategory(note.category || 'Personal');
        setColor(note.color || null);
        setPinned(note.pinned || false);
      } else {
        resetForm();
      }
    }
  }, [note, visible]);

  // Update editor content when visible, note, or editorLoaded changes
  useEffect(() => {
    if (visible && editorLoaded && richText.current) {
      // Force text color update in case it didn't take
      // We use a small timeout to ensure the webview is ready to accept JS
      setTimeout(() => {
        richText.current?.setContentHTML(note ? note.content : '');
      }, 100);
    }
  }, [visible, editorLoaded, note]);

  const resetForm = () => {
    setTitle('');
    setContent('');
    setCategory('Personal');
    setColor(null);
    setPinned(false);
    if (richText.current && editorLoaded) {
      richText.current.setContentHTML('');
    }
  };

  const handleSave = async () => {
    let htmlContent = content;
    if (richText.current) {
      htmlContent = await richText.current.getContentHtml();
    }
    
    if (!title.trim()) {
      Alert.alert('Missing Title', 'Please add a title to your note.');
      return;
    }

    const noteData = {
      id: note?.id || Date.now().toString(),
      title: title.trim(),
      content: htmlContent || '',
      category,
      color,
      pinned,
      date: note?.date || new Date().toISOString(),
    };

    onSave(noteData);
    onClose();
  };

  const handleReminder = () => {
    Alert.alert(
      'Set Reminder',
      'When would you like to be reminded?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: '15 Mins', onPress: () => scheduleNotification(title, 'Reminder for your note', 15 * 60) },
        { text: '1 Hour', onPress: () => scheduleNotification(title, 'Reminder for your note', 60 * 60) },
        { text: 'Tomorrow', onPress: () => scheduleNotification(title, 'Reminder for your note', 24 * 60 * 60) },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.modalContainer}
      >
        <View style={[styles.modalContent, { backgroundColor }]}>
          
          {/* Header */}
          <View style={styles.header}>
            <TextInput
              style={[styles.titleInput, { color: textColor }]}
              placeholder="Title"
              placeholderTextColor={placeholderColor}
              value={title}
              onChangeText={setTitle}
            />
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={() => setPinned(!pinned)}>
                <MaterialCommunityIcons 
                  name={pinned ? "pin" : "pin-outline"} 
                  size={24} 
                  color={iconColor} 
                  style={{ opacity: pinned ? 1 : 0.5 }}
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleReminder}>
                <Feather name="clock" size={24} color={iconColor} />
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose}>
                <Feather name="x" size={24} color={iconColor} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Editor */}
          <View style={styles.editorContainer}>
            <RichToolbar
              editor={richText}
              actions={[
                actions.setBold,
                actions.setItalic,
                actions.setUnderline,
                actions.insertBulletsList,
                actions.insertOrderedList,
                actions.checkboxList,
                actions.keyboard, // Added keyboard dismiss action
              ]}
              iconTint={color ? '#000' : theme.colors.text}
              selectedIconTint={theme.colors.primary}
              disabledIconTint={theme.colors.textSecondary}
              style={[styles.toolbar, { backgroundColor: color ? 'rgba(0,0,0,0.05)' : theme.colors.card }]}
            />
            
            {/* 
              Removed wrapping ScrollView for RichEditor to avoid conflicts.
              RichEditor handles its own scrolling.
            */}
            <RichEditor
              ref={richText}
              placeholder="Start typing..."
              initialContentHTML={note ? note.content : ''}
              editorInitializedCallback={() => setEditorLoaded(true)}
              editorStyle={{
                backgroundColor: 'transparent',
                color: textColor,
                placeholderColor: placeholderColor,
                contentCSSText: `
                  font-size: 16px; 
                  min-height: 200px; 
                  color: ${textColor}; 
                  background-color: transparent;
                `,
              }}
              useContainer={true} // Let it manage container
              onChange={setContent}
              style={{ flex: 1, backgroundColor: 'transparent' }}
            />
          </View>

          {/* Footer controls */}
          <View style={styles.footer}>
            {/* Color Picker */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorPicker}>
              <TouchableOpacity
                style={[styles.colorOption, !color && styles.colorOptionSelected, { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border }]}
                onPress={() => setColor(null)}
              />
              {COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.colorOption, color === c && styles.colorOptionSelected, { backgroundColor: theme.noteColors[c] }]}
                  onPress={() => setColor(c)}
                />
              ))}
            </ScrollView>

            {/* Category Picker */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryPicker}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    category === cat && styles.categoryChipActive,
                    { borderColor: color ? 'rgba(0,0,0,0.2)' : theme.colors.border }
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[
                    styles.categoryText,
                    category === cat && styles.categoryTextActive,
                    { color: color ? (category === cat ? '#fff' : '#000') : theme.colors.text }
                  ]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>

        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    height: '95%',
    borderTopLeftRadius: theme.borderRadius.l,
    borderTopRightRadius: theme.borderRadius.l,
    padding: theme.spacing.m,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.m,
  },
  titleInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    marginRight: theme.spacing.m,
  },
  headerActions: {
    flexDirection: 'row',
    gap: theme.spacing.m,
    alignItems: 'center',
  },
  editorContainer: {
    flex: 1,
    marginBottom: theme.spacing.m,
    // Ensure it has bounds
    minHeight: 200,
  },
  toolbar: {
    borderTopLeftRadius: theme.borderRadius.m,
    borderTopRightRadius: theme.borderRadius.m,
  },
  footer: {
    gap: theme.spacing.m,
  },
  colorPicker: {
    flexDirection: 'row',
    marginBottom: theme.spacing.s,
    maxHeight: 40,
  },
  colorOption: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: theme.spacing.s,
  },
  colorOptionSelected: {
    borderWidth: 2,
    borderColor: theme.colors.text,
  },
  categoryPicker: {
    flexDirection: 'row',
    marginBottom: theme.spacing.m,
    maxHeight: 40,
  },
  categoryChip: {
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.s,
    borderRadius: theme.borderRadius.l,
    borderWidth: 1,
    marginRight: theme.spacing.s,
  },
  categoryChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  categoryText: {
    fontSize: 12,
  },
  categoryTextActive: {
    fontWeight: 'bold',
    color: '#000',
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.m,
    borderRadius: theme.borderRadius.l,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
