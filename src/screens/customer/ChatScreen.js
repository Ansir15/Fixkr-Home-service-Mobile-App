import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import { bookingService } from '../../services/bookingService';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { subscribeToDb } from '../../services/mockDb';

export const ChatScreen = ({ route }) => {
  const { bookingId } = route.params;
  const { user } = useAuth();
  const { theme } = useTheme();

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef(null);

  const loadMessages = async () => {
    try {
      const chatLogs = await bookingService.getChatMessages(bookingId);
      setMessages(chatLogs);
    } catch (err) {
      console.error('Error loading chat:', err);
    }
  };

  useEffect(() => {
    loadMessages();
    const unsubscribe = subscribeToDb(() => { loadMessages(); });
    return unsubscribe;
  }, [bookingId]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const textToSend = inputText.trim();
    setInputText('');
    try {
      await bookingService.sendChatMessage(bookingId, user.id, textToSend);
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  const renderMessageBubble = ({ item }) => {
    const isMe = item.senderId === user.id;
    return (
      <View style={[styles.bubbleContainer, isMe ? styles.bubbleMeContainer : styles.bubbleOtherContainer]}>
        <View style={[styles.bubble, isMe ? styles.bubbleMe : { ...styles.bubbleOther, backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.messageText, isMe ? styles.messageMeText : { color: theme.text }]}>
            {item.text}
          </Text>
        </View>
        <Text style={[styles.timestampText, { color: theme.textMuted }]}>
          {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessageBubble}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.feedContainer}
          ListEmptyComponent={
            <View style={styles.emptyFeed}>
              <Ionicons name="chatbubbles-outline" size={40} color={theme.textMuted} />
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>No messages yet. Send a greeting!</Text>
            </View>
          }
        />

        <View style={[styles.inputDock, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: theme.inputBg,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
            placeholder="Type your message..."
            placeholderTextColor={theme.textMuted}
            cursorColor={Colors.primary}
            selectionColor={Colors.primaryLight}
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <Pressable
            style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={18} color={Colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  feedContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  bubbleContainer: {
    marginBottom: 12,
    maxWidth: '75%',
  },
  bubbleMeContainer: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  bubbleOtherContainer: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleMe: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 2,
  },
  bubbleOther: {
    borderBottomLeftRadius: 2,
    borderWidth: 1,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  messageMeText: {
    color: Colors.white,
  },
  timestampText: {
    fontSize: 10,
    marginTop: 4,
    marginHorizontal: 4,
  },
  emptyFeed: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 13,
    marginTop: 10,
    textAlign: 'center',
  },
  inputDock: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  textInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 14,
    lineHeight: 20,
    marginRight: 10,
    textAlignVertical: 'top',
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: Colors.gray400,
  },
});

export default ChatScreen;
