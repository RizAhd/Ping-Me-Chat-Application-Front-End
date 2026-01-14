import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useWebSocket } from './WebSocketProvider';
import { useChatList } from './UseChatList';
import { useUserList } from './UseUserList';

export const DebugPanel = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { isConnected, userId, socket } = useWebSocket();
  const chatList = useChatList();
  const userList = useUserList();

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  if (!isVisible) {
    return (
      <TouchableOpacity
        onPress={toggleVisibility}
        style={styles.debugButton}
      >
        <Text style={styles.debugButtonText}>DEBUG</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.debugPanel}>
      <TouchableOpacity
        onPress={toggleVisibility}
        style={styles.closeButton}
      >
        <Text style={styles.closeButtonText}>✕</Text>
      </TouchableOpacity>

      <ScrollView style={styles.scrollView}>
        <Text style={styles.title}>Debug Panel</Text>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>WebSocket Status</Text>
          <Text>Connected: {isConnected ? '✅' : '❌'}</Text>
          <Text>User ID: {userId || 'Not set'}</Text>
          <Text>Ready State: {socket?.readyState}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chat List</Text>
          <Text>Count: {chatList.length}</Text>
          {chatList.slice(0, 3).map((chat, index) => (
            <Text key={index} style={styles.item}>
              {chat.friendName}: "{chat.lastMessage}"
            </Text>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>User List</Text>
          <Text>Count: {userList.length}</Text>
          {userList.slice(0, 3).map((user, index) => (
            <Text key={index} style={styles.item}>
              {user.firstName} {user.lastName} (ID: {user.id})
            </Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  debugButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: '#ef4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    zIndex: 999,
  },
  debugButtonText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  debugPanel: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 300,
    height: 400,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 1000,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1001,
  },
  closeButtonText: {
    fontSize: 18,
    color: '#64748b',
  },
  scrollView: {
    flex: 1,
    marginTop: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#1f2937',
  },
  section: {
    marginBottom: 20,
    padding: 10,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#475569',
  },
  item: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
});