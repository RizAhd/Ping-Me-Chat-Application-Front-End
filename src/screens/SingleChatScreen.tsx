import {
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RootStack } from "../../App";
import { useLayoutEffect, useState, useEffect, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useSingleChat } from "../socket/UseSingleChat";
import { Chat } from "../socket/chat";
import { formatChatTime } from "../util/DateFormatter";
import { useSendChat } from "../socket/UseSendChat";

type SingleChatScreenProps = NativeStackScreenProps<RootStack, "SingleChatScreen">;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function SingleChatScreen({
  route,
  navigation,
}: SingleChatScreenProps) {
  const { chatId, friendName, lastSeenTime, profileImage } = route.params;
  const singleChat = useSingleChat(chatId);
  const messages = singleChat.messages || [];
  const friend = singleChat.friend;
  const sendMessage = useSendChat();

  const [input, setInput] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const flatListRef = useRef<FlatList>(null);
  const textInputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 100);
    }
  }, [messages.length]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: "",
      headerTitle: () => (
        <View style={styles.headerCenter}>
          <Image 
            source={{ uri: profileImage || 'https://via.placeholder.com/40' }} 
            style={styles.headerProfileImage} 
          />
          <View style={styles.headerInfo}>
            <Text style={styles.friendName} numberOfLines={1}>
              {friend ? `${friend.firstName} ${friend.lastName}` : friendName}
            </Text>
            <Text style={styles.lastSeenText} numberOfLines={1}>
              {friend?.status === "ONLINE"
                ? "Online"
                : `Last seen ${formatChatTime(friend?.updatedAt ?? lastSeenTime)}`}
            </Text>
          </View>
        </View>
      ),
      headerLeft: () => (
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
        >
          <Ionicons name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
      ),
      headerRight: () => (
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerActionButton}>
            <Ionicons name="videocam" size={22} color="#3b82f6" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerActionButton}>
            <Ionicons name="call" size={20} color="#3b82f6" />
          </TouchableOpacity>
        </View>
      ),
      headerStyle: {
        backgroundColor: '#ffffff',
      
      },
    });
  }, [navigation, friend, lastSeenTime, profileImage, friendName]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };

  const handleSendChat = async () => {
    if (!input.trim() || isSending) return;
    
    setIsSending(true);
    const messageToSend = input.trim();
    setInput("");
    
    try {
      await sendMessage(chatId, messageToSend);
      
      setTimeout(() => {
        if (flatListRef.current && messages.length > 0) {
          flatListRef.current.scrollToOffset({ offset: 0, animated: true });
        }
      }, 100);
    } catch (error) {
      console.error('Error sending message:', error);
      setInput(messageToSend);
    } finally {
      setIsSending(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "READ":
        return { name: "checkmark-done", color: "#3b82f6" };
      case "DELIVERED":
        return { name: "checkmark-done", color: "#94a3b8" };
      case "SENT":
        return { name: "checkmark", color: "#94a3b8" };
      default:
        return { name: "time-outline", color: "#94a3b8" };
    }
  };

  const renderItem = ({ item, index }: { item: Chat; index: number }) => {
    const isMe = item.from.id !== chatId;
    const showTimeSeparator = index === messages.length - 1 || 
      new Date(item.createdAt).toDateString() !== 
      new Date(messages[index + 1]?.createdAt).toDateString();
    
    const statusIcon = getStatusIcon(item.status);

    return (
      <View>
        {showTimeSeparator && (
          <View style={styles.timeSeparator}>
            <Text style={styles.timeSeparatorText}>
              {new Date(item.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </Text>
          </View>
        )}
        <View style={[
          styles.messageContainer,
          isMe ? styles.myMessageContainer : styles.theirMessageContainer,
        ]}>
          {!isMe && (
            <Image
              source={{ uri: profileImage || 'https://via.placeholder.com/32' }}
              style={styles.senderAvatar}
            />
          )}
          <View style={[
            styles.messageBubble,
            isMe ? styles.myBubble : styles.theirBubble,
          ]}>
            {!isMe && (
              <Text style={styles.senderName}>
                {item.from.firstName}
              </Text>
            )}
            <Text style={isMe ? styles.myText : styles.theirText}>
              {item.message}
            </Text>
            <View style={styles.messageFooter}>
              <Text style={[
                styles.timeText,
                isMe ? styles.myTimeText : styles.theirTimeText,
              ]}>
                {formatChatTime(item.createdAt)}
              </Text>
              {isMe && (
                <Ionicons
                  name={statusIcon.name as any}
                  size={12}
                  color={statusIcon.color}
                  style={styles.statusIcon}
                />
              )}
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyContent}>
        <Ionicons name="chatbubble-outline" size={60} color="#dbeafe" />
        <Text style={styles.emptyTitle}>No messages yet</Text>
        <Text style={styles.emptySubtitle}>
          Start the conversation with {friendName}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={["right", "bottom", "left"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderItem}
        inverted={messages.length > 0}
        keyExtractor={(item) => `${item.id}_${item.createdAt}`}
        contentContainerStyle={[
          styles.messagesContent,
          messages.length === 0 && styles.emptyMessagesContent
        ]}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={['#2563eb']}
            tintColor="#2563eb"
          />
        }
        ListEmptyComponent={renderEmptyComponent}
        ListFooterComponent={messages.length > 0 ? <View style={{ height: 20 }} /> : null}
        onContentSizeChange={() => {
          if (messages.length > 0) {
            flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
          }
        }}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={20}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <View style={styles.inputContainer}>
          <TouchableOpacity 
            style={styles.attachmentButton}
            onPress={() => console.log('Attachment pressed')}
          >
            <Ionicons name="add" size={24} color="#64748b" />
          </TouchableOpacity>
          
          <TextInput
            ref={textInputRef}
            value={input}
            onChangeText={setInput}
            placeholder="Type a message..."
            placeholderTextColor="#94a3b8"
            style={styles.textInput}
            multiline
            maxLength={1000}
            returnKeyType="default"
            blurOnSubmit={false}
            editable={!isSending}
          />
          
          <TouchableOpacity
            style={[
              styles.sendButton,
              input.trim() ? styles.sendButtonActive : styles.sendButtonInactive,
              isSending && styles.sendButtonDisabled,
            ]}
            onPress={handleSendChat}
            disabled={!input.trim() || isSending}
          >
            {isSending ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Ionicons 
                name="send" 
                size={18} 
                color={input.trim() ? "white" : "#94a3b8"} 
              />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },

  // Header Styles
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    maxWidth: SCREEN_WIDTH * 0.65,
  },
  headerProfileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  headerInfo: {
    flex: 1,
  },
  friendName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 2,
  },
  lastSeenText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '400',
  },
  backButton: {
    padding: 8,
    marginLeft: 4,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 8,
  },
  headerActionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Messages List
  messagesContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    flexGrow: 1,
  },
  emptyMessagesContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4b5563',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    paddingHorizontal: 40,
  },

  // Time Separator
  timeSeparator: {
    alignItems: 'center',
    marginVertical: 16,
  },
  timeSeparatorText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
  },

  // Message Item
  messageContainer: {
    flexDirection: 'row',
    marginVertical: 4,
    maxWidth: '100%',
  },
  myMessageContainer: {
    justifyContent: 'flex-end',
  },
  theirMessageContainer: {
    justifyContent: 'flex-start',
  },
  senderAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
    alignSelf: 'flex-end',
    marginBottom: 4,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
  messageBubble: {
    maxWidth: '75%',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
    paddingBottom: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  myBubble: {
    backgroundColor: '#2563eb',
    borderBottomRightRadius: 4,
  },
  theirBubble: {
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563eb',
    marginBottom: 4,
  },
  myText: {
    color: '#ffffff',
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400',
  },
  theirText: {
    color: '#1e293b',
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400',
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  timeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  myTimeText: {
    color: 'rgba(255, 255, 255, 0.75)',
  },
  theirTimeText: {
    color: '#64748b',
  },
  statusIcon: {
    marginLeft: 2,
  },

  // Input Area
  inputContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 12 : 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 5,
  },
  attachmentButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 2,
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 10 : 8,
    paddingBottom: Platform.OS === 'ios' ? 10 : 8,
    backgroundColor: '#f8fafc',
    borderRadius: 20,
    fontSize: 15,
    color: '#1e293b',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    textAlignVertical: 'center',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  sendButtonActive: {
    backgroundColor: '#2563eb',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  sendButtonInactive: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
});