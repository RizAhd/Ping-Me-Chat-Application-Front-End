import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { RootStack } from "../../App";
import { useNavigation } from "@react-navigation/native";
import {
  FlatList,
  Image,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { User } from "../socket/chat";
import { useUserList } from "../socket/UseUserList";

type NewChatScreenProp = NativeStackNavigationProp<RootStack, "NewChatScreen">;

export default function NewChatScreen() {
  const navigation = useNavigation<NewChatScreenProp>();
  const [search, setSearch] = useState("");
  const users = useUserList();

  const filteredUsers = users
    .filter(user => 
      user.firstName.toLowerCase().includes(search.toLowerCase()) ||
      user.lastName.toLowerCase().includes(search.toLowerCase()) ||
      user.contactNo.includes(search)
    )
    .sort((a, b) => a.firstName.localeCompare(b.firstName));

  const navigateToChat = (item: User) => {
    navigation.replace("SingleChatScreen", {
      chatId: item.id,
      friendName: `${item.firstName} ${item.lastName}`,
      lastSeenTime: item.updatedAt,
      profileImage: item.profileImage || 
        `https://ui-avatars.com/api/?name=${item.firstName}+${item.lastName}&background=0ea5e9&color=ffffff&bold=true`,
    });
  };

  const renderContactItem = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={styles.contactItem}
      onPress={() => navigateToChat(item)}
    >
      <View style={styles.avatarContainer}>
        <Image
          source={{ 
            uri: item.profileImage || 
              `https://ui-avatars.com/api/?name=${item.firstName}+${item.lastName}&background=0ea5e9&color=ffffff&bold=true`
          }}
          style={styles.avatar}
        />
        {item.status === "ACTIVE" && <View style={styles.onlineDot} />}
      </View>
      
      <View style={styles.contactDetails}>
        <Text style={styles.contactName}>
          {item.firstName} {item.lastName}
        </Text>
        <Text style={styles.contactStatus}>
          {item.status === "ACTIVE" ? "Online" : "Offline"}
        </Text>
      </View>
      
      <Ionicons name="chevron-forward" size={20} color="#d1d5db" />
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons name="people-outline" size={40} color="#3b82f6" />
      </View>
      <Text style={styles.emptyTitle}>
        {search ? "No contacts found" : "No contacts"}
      </Text>
      <Text style={styles.emptyText}>
        {search 
          ? "Try a different search" 
          : "Add contacts to start chatting"
        }
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#2563eb" />
        </TouchableOpacity>
        
        <View style={styles.headerTitle}>
          <Text style={styles.headerTitleText}>New Chat</Text>
          <Text style={styles.headerSubtitle}>
            {users.length} contact{users.length !== 1 ? 's' : ''}
          </Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#6b7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search contacts..."
            placeholderTextColor="#9ca3af"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={20} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* New Contact Button */}
      <TouchableOpacity
        style={styles.newContactButton}
        onPress={() => navigation.navigate("NewContactScreen")}
      >
        <View style={styles.newContactIcon}>
          <Feather name="user-plus" size={24} color="white" />
        </View>
        <View style={styles.newContactText}>
          <Text style={styles.newContactTitle}>New Contact</Text>
          <Text style={styles.newContactSubtitle}>Add someone new</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#d1d5db" />
      </TouchableOpacity>

      {/* Contacts List */}
      <FlatList
        data={filteredUsers}
        renderItem={renderContactItem}
        keyExtractor={(item) => item.id.toString()}
        // @ts-ignore
        ListHeaderComponent={
          filteredUsers.length > 0 && (
            <View style={styles.listHeader}>
              <Text style={styles.listHeaderText}>
                Contacts ({filteredUsers.length})
              </Text>
            </View>
          )
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    
    
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    marginLeft: 12,
  },
  headerTitleText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  // Search
  searchContainer: {
    padding: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 16,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#374151',
  },
  // New Contact Button
  newContactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  newContactIcon: {
    width: 48,
    height: 48,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  newContactText: {
    flex: 1,
  },
  newContactTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  newContactSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  // List
  listContent: {
    paddingBottom: 20,
  },
  listHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f9fafb',
  },
  listHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  // Contact Item
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    backgroundColor: '#10b981',
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  contactDetails: {
    flex: 1,
    marginLeft: 12,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  contactStatus: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  // Empty State
  emptyContainer: {
    alignItems: 'center',
    marginTop: 40,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
} as const;