import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Animated,
  Easing,
  Dimensions,
  ActivityIndicator,
  Alert,
} from "react-native";
import { RootStack } from "../../App";
import { useNavigation } from "@react-navigation/native";
import { useContext, useLayoutEffect, useState, useRef, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useChatList } from "../socket/UseChatList";
import { formatChatTime } from "../util/DateFormatter";
import { Chat } from "../socket/chat";
import { AuthContext } from "../components/AuthProvider";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";

type HomeScreenProps = NativeStackNavigationProp<RootStack, "HomeScreen">;

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isSmallScreen = screenWidth < 375;

export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenProps>();
  const [search, setSearch] = useState("");
  const chatList = useChatList();
  const [isModalVisible, setModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
  const [isLoading, setIsLoading] = useState(true);
  const auth = useContext(AuthContext);

  // Loading indicator animation
  const loadingProgress = useRef(new Animated.Value(0)).current;
  const loadingOpacity = useRef(new Animated.Value(1)).current;
  const [showLoading, setShowLoading] = useState(true);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const searchFocusAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;

  // Debug logging
  useEffect(() => {
    console.log("🏠 HomeScreen - Current User ID:", auth?.userId);
    console.log("🏠 HomeScreen - Chat List Length:", chatList.length);
  }, [chatList, auth?.userId]);

  useEffect(() => {
    // Initial loading animation (2-3 seconds)
    const loadingTimer = setTimeout(() => {
      Animated.timing(loadingOpacity, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        setShowLoading(false);
        // Fade in main content
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, 2000);

    // Animate loading progress bar
    Animated.timing(loadingProgress, {
      toValue: 100,
      duration: 2000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();

    return () => clearTimeout(loadingTimer);
  }, []);

  // Update tab indicator when activeTab changes
  useEffect(() => {
    Animated.timing(tabIndicatorAnim, {
      toValue: activeTab === "all" ? 0 : 1,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

  // Camera functionality
  const openCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Camera permission is required to take photos.');
        return;
      }

      let result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        console.log("Camera photo captured:", result.assets[0].uri);
        Alert.alert('Success', 'Photo captured successfully!');
      }
    } catch (error) {
      console.error("Camera error:", error);
      Alert.alert('Error', 'Failed to open camera');
    }
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      header: () => (
        <View className={`h-${isSmallScreen ? '20' : '24'} bg-white justify-center items-center flex-row border-b border-gray-100 px-5 ${Platform.OS === "ios" ? `pt-${isSmallScreen ? '5' : '10'}` : `pt-${isSmallScreen ? '3' : '5'}`} ${Platform.OS === "ios" ? `pb-${isSmallScreen ? '3' : '5'}` : `pb-${isSmallScreen ? '2' : '3'}`}`}>
          <View className="flex-1 items-start">
            <View className="flex-row items-center">
              {/* Logo without animation */}
              <View className={`w-${isSmallScreen ? '8' : '10'} h-${isSmallScreen ? '8' : '10'} bg-blue-600 rounded-${isSmallScreen ? 'xl' : '2xl'} justify-center items-center mr-${isSmallScreen ? '2' : '3'} shadow-lg shadow-blue-600/30`}>
                <View className={`w-${isSmallScreen ? '4' : '5'} h-${isSmallScreen ? '3.5' : '4.5'} border-2 border-white rounded-${isSmallScreen ? 'md' : 'lg'} border-b-${isSmallScreen ? '4' : '6'} border-b-white relative`}>
                  <View className={`w-${isSmallScreen ? '1.5' : '2'} h-${isSmallScreen ? '0.5' : '0.75'} bg-white rounded-sm absolute bottom-${isSmallScreen ? '0.5' : '0.75'} left-${isSmallScreen ? '0.75' : '1'}`} />
                </View>
              </View>
              <Text className={`font-black text-blue-600 ${isSmallScreen ? 'text-xl' : 'text-2xl'} tracking-tight`}>
                PingMe
              </Text>
            </View>
          </View>

          <View>
            <View className={`flex-row gap-${isSmallScreen ? '3' : '5'}`}>
              {/* Camera Icon */}
              <TouchableOpacity
                className={`p-${isSmallScreen ? '1.5' : '2'}`}
                onPress={openCamera}
              >
                <Ionicons
                  name="camera"
                  size={isSmallScreen ? 20 : 24}
                  color="#3b82f6"
                />
              </TouchableOpacity>

              {/* Menu Icon */}
              <TouchableOpacity
                className={`p-${isSmallScreen ? '1.5' : '2'}`}
                onPress={() => setModalVisible(true)}
              >
                <Ionicons
                  name="ellipsis-vertical"
                  size={isSmallScreen ? 18 : 22}
                  color="#64748b"
                />
              </TouchableOpacity>

              {/* Modal */}
              <Modal
                animationType="fade"
                visible={isModalVisible}
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
              >
                <Pressable
                  className="flex-1 bg-black/40 justify-end"
                  onPress={() => setModalVisible(false)}
                >
                  <Pressable onPress={(e) => e.stopPropagation()}>
                    <View className="justify-end items-end p-5">
                      <View className="bg-white rounded-2xl w-4/5 max-w-72 p-4 shadow-2xl shadow-black/10">
                        <TouchableOpacity
                          className="flex-row items-center py-4 border-b border-gray-100"
                          onPress={() => {
                            navigation.navigate("SettingScreen");
                            setModalVisible(false);
                          }}
                        >
                          <Ionicons name="settings-outline" size={20} color="#64748b" className="mr-3" />
                          <Text className="font-semibold text-gray-900 text-base">Settings</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          className="flex-row items-center py-4 border-b border-gray-100"
                          onPress={() => {
                            navigation.navigate("ProfileScreen");
                            setModalVisible(false);
                          }}
                        >
                          <Ionicons name="person-outline" size={20} color="#64748b" className="mr-3" />
                          <Text className="font-semibold text-gray-900 text-base">My Profile</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          className="flex-row items-center py-4"
                          onPress={() => {
                            if (auth) auth.signOut();
                            setModalVisible(false);
                          }}
                        >
                          <Ionicons name="log-out-outline" size={20} color="#ef4444" className="mr-3" />
                          <Text className="font-semibold text-red-500 text-base">Log Out</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </Pressable>
                </Pressable>
              </Modal>
            </View>
          </View>
        </View>
      ),
    });
  }, [navigation, isModalVisible]);

  // Filter chats based on active tab and search
  const filteredChats = [...chatList]
    .filter((chat) => {
      if (!chat) return false;

      const matchesSearch =
        chat.friendName?.toLowerCase().includes(search.toLowerCase()) ||
        chat.lastMessage?.toLowerCase().includes(search.toLowerCase());

      if (activeTab === "unread") {
        return matchesSearch && chat.unreadCount > 0;
      }
      return matchesSearch;
    })
    .sort((a, b) => {
      const dateA = a.lastTimeStamp ? new Date(a.lastTimeStamp).getTime() : 0;
      const dateB = b.lastTimeStamp ? new Date(b.lastTimeStamp).getTime() : 0;
      return dateB - dateA;
    });

  const handleSearchFocus = () => {
    Animated.timing(searchFocusAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleSearchBlur = () => {
    Animated.timing(searchFocusAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const searchContainerScale = searchFocusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.02]
  });

  const searchBorderColor = searchFocusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#e2e8f0', '#2563eb']
  });

  const renderItem = ({ item }: { item: Chat }) => (
    <Animated.View style={{ opacity: fadeAnim }}>
      <TouchableOpacity
        className={`flex-row items-center bg-white border-b border-gray-50 ${isSmallScreen ? 'py-3 px-4' : 'py-4 px-5'}`}
        onPress={() => {
          navigation.navigate("SingleChatScreen", {
            chatId: item.friendId,
            friendName: item.friendName,
            lastSeenTime: formatChatTime(item.lastTimeStamp),
            profileImage: item.profileImage
              ? item.profileImage
              : `https://ui-avatars.com/api/?name=${item.friendName.replace(" ", "+")}&background=0ea5e9&color=ffffff`,
          });
        }}
      >
        <View className="relative">
          <View className={`${isSmallScreen ? 'w-14 h-14 rounded-2xl' : 'w-16 h-16 rounded-2xl'} bg-blue-50 justify-center items-center border-2 border-white shadow-sm shadow-black/10`}>
            {item.profileImage ? (
              <Image
                source={{ uri: item.profileImage }}
                className={`${isSmallScreen ? 'w-14 h-14 rounded-2xl' : 'w-16 h-16 rounded-2xl'}`}
              />
            ) : (
              <Image
                source={{
                  uri: `https://ui-avatars.com/api/?name=${item.friendName.replace(" ", "+")}&background=0ea5e9&color=ffffff&bold=true`,
                }}
                className={`${isSmallScreen ? 'w-14 h-14 rounded-2xl' : 'w-16 h-16 rounded-2xl'}`}
              />
            )}
          </View>
          {item.unreadCount > 0 && (
            <View className={`absolute -top-1 -right-1 bg-red-500 rounded-full min-w-${isSmallScreen ? '4' : '5'} h-${isSmallScreen ? '4' : '5'} justify-center items-center border-2 border-white`}>
              <Text className={`text-white ${isSmallScreen ? 'text-xs' : 'text-xs'} font-black`}>
                {item.unreadCount > 99 ? "99+" : item.unreadCount}
              </Text>
            </View>
          )}
        </View>

        <View className="flex-1 ml-4">
          <View className="flex-row justify-between items-center mb-1">
            <Text
              className={`font-bold ${isSmallScreen ? 'text-base' : 'text-lg'} ${item.unreadCount > 0 ? 'text-gray-900' : 'text-gray-700'} flex-1`}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.friendName}
            </Text>
            <Text className={`font-medium ${isSmallScreen ? 'text-xs' : 'text-xs'} ${item.unreadCount > 0 ? 'text-blue-600' : 'text-gray-500'} ml-2`}>
              {formatChatTime(item.lastTimeStamp)}
            </Text>
          </View>

          <View className="flex-row justify-between items-center">
            <Text
              className={`${isSmallScreen ? 'text-sm' : 'text-sm'} ${item.unreadCount > 0 ? 'font-semibold text-gray-900' : 'font-medium text-gray-500'} flex-1`}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.lastMessage}
            </Text>
            {item.unreadCount > 0 && (
              <View className={`bg-blue-600 rounded-full min-w-${isSmallScreen ? '5' : '6'} h-${isSmallScreen ? '5' : '6'} justify-center items-center ml-2`}>
                <Text className={`text-white ${isSmallScreen ? 'text-xs' : 'text-xs'} font-black`}>
                  {item.unreadCount > 99 ? "99+" : item.unreadCount}
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  const tabIndicatorPosition = tabIndicatorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, screenWidth * 0.5 - 32]
  });

  const unreadCount = chatList.filter(chat => chat.unreadCount > 0).length;

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["right", "bottom", "left"]}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#ffffff"
        translucent={false}
      />

      {/* Loading Screen */}
      {showLoading && (
        <Animated.View
          style={{ opacity: loadingOpacity }}
          className="absolute inset-0 bg-white z-50 justify-center items-center"
        >
          <View className="items-center">
            {/* Logo */}
            <View className={`${isSmallScreen ? 'w-32 h-32' : 'w-40 h-40'} bg-blue-600 rounded-3xl justify-center items-center mb-8 shadow-2xl shadow-blue-600/30`}>
              <View className={`${isSmallScreen ? 'w-20 h-16' : 'w-24 h-20'} border-4 border-white rounded-xl border-b-8 border-b-white relative`}>
                <View className={`${isSmallScreen ? 'w-8 h-2' : 'w-10 h-3'} bg-white rounded-sm absolute ${isSmallScreen ? 'bottom-2 left-3' : 'bottom-3 left-4'}`} />
              </View>
            </View>

            {/* App Name */}
            <Text className={`font-black text-blue-600 ${isSmallScreen ? 'text-3xl' : 'text-4xl'} mb-4`}>
              PingMe
            </Text>

            {/* Progress Bar */}
            <View className={`${isSmallScreen ? 'w-48' : 'w-56'} h-1.5 bg-gray-200 rounded-full overflow-hidden`}>
              <Animated.View
                style={{
                  width: loadingProgress.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%']
                  })
                }}
                className="h-full bg-blue-600 rounded-full"
              />
            </View>

            {/* Loading Text */}
            <Text className="text-gray-500 text-sm mt-4">
              Loading your conversations...
            </Text>
          </View>
        </Animated.View>
      )}

      {/* Main Content */}
      <Animated.View style={{ opacity: fadeAnim }} className="flex-1">
        {/* Search Bar */}
        <View className={`${isSmallScreen ? 'px-4 pt-3 pb-2' : 'px-5 pt-4 pb-3'}`}>
          <Animated.View
            style={{
              transform: [{ scale: searchContainerScale }],
              borderColor: searchBorderColor,
            }}
            className="border-2 rounded-2xl bg-white shadow-sm"
          >
            <View className={`flex-row items-center ${isSmallScreen ? 'px-3 h-12' : 'px-4 h-14'}`}>
              <Ionicons name="search" size={isSmallScreen ? 18 : 20} color="#64748b" />
              <TextInput
                className="flex-1 font-medium text-gray-900 ml-3"
                style={{ fontSize: isSmallScreen ? 15 : 16 }}
                placeholder="Search conversations..."
                placeholderTextColor="#9ca3af"
                value={search}
                onChangeText={(text) => setSearch(text)}
                onFocus={handleSearchFocus}
                onBlur={handleSearchBlur}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <Ionicons name="close-circle" size={isSmallScreen ? 18 : 20} color="#9ca3af" />
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>
        </View>

        {/* Tabs Section */}
        <View className={`${isSmallScreen ? 'px-4 pb-2' : 'px-5 pb-3'}`}>
          <View className="bg-white rounded-2xl p-1 flex-row relative border border-gray-100 shadow-sm">
            {/* Animated Tab Indicator */}
            <Animated.View
              style={{
                transform: [{ translateX: tabIndicatorPosition }],
              }}
              className="absolute bg-blue-600 rounded-xl m-1 shadow-lg shadow-blue-600/20"
              // @ts-ignore
              style={{
                width: '50%',
                height: isSmallScreen ? 36 : 44,
              }}
            />

            {/* All Chats Tab */}
            <TouchableOpacity
              className="flex-1 rounded-xl items-center justify-center"
              style={{
                backgroundColor: activeTab === "all" ? "#2563eb" : "#f1f5f9",
                height: isSmallScreen ? 36 : 44
              }}
              onPress={() => setActiveTab("all")}
            >
              <Text style={{
                fontSize: isSmallScreen ? 14 : 16,
                fontWeight: '600',
                color: activeTab === "all" ? "#ffffff" : "#1e293b"
              }}>
                All Chats
              </Text>
            </TouchableOpacity>

            {/* Unread Tab */}
            <TouchableOpacity
              className="flex-1 rounded-xl items-center justify-center ml-1.5"
              style={{
                backgroundColor: activeTab === "unread" ? "#2563eb" : "#f1f5f9",
                height: isSmallScreen ? 36 : 44
              }}
              onPress={() => setActiveTab("unread")}
            >
              <View className="flex-row items-center">
                <Text style={{
                  fontSize: isSmallScreen ? 14 : 16,
                  fontWeight: '600',
                  color: activeTab === "unread" ? "#ffffff" : "#1e293b"
                }}>
                  Unread
                </Text>

                {unreadCount > 0 && (
                  <View style={{
                    marginLeft: 6,
                    backgroundColor: activeTab === "unread" ? "#ffffff" : "#ef4444",
                    borderRadius: 999,
                    minWidth: isSmallScreen ? 16 : 20,
                    height: isSmallScreen ? 16 : 20,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 4,
                  }}>
                    <Text style={{
                      fontSize: isSmallScreen ? 10 : 12,
                      fontWeight: '900',
                      color: activeTab === "unread" ? "#2563eb" : "#ffffff"
                    }}>
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Chat List Header */}
        <View className={`${isSmallScreen ? 'px-4 pb-2' : 'px-5 pb-2'}`}>
          <Text className={`font-medium ${isSmallScreen ? 'text-xs' : 'text-sm'} text-gray-500`}>
            {activeTab === "all" ? "All Conversations" : "Unread Messages"} • {filteredChats.length}
          </Text>
        </View>

        {/* Chat List */}
        <View className="flex-1">
          {filteredChats.length === 0 ? (
            <View className="flex-1 justify-center items-center px-6">
              <View className={`${isSmallScreen ? 'w-20 h-20' : 'w-24 h-24'} bg-blue-50 rounded-2xl justify-center items-center mb-6 shadow-sm`}>
                <Ionicons
                  name={activeTab === "unread" ? "checkmark-done" : "chatbubble-outline"}
                  size={isSmallScreen ? 32 : 40}
                  color="#2563eb"
                />
              </View>
              <Text className={`font-bold ${isSmallScreen ? 'text-xl' : 'text-2xl'} text-gray-900 text-center mb-2`}>
                {activeTab === "unread" ? "No Unread Messages" : "No Conversations"}
              </Text>
              <Text className={`font-normal ${isSmallScreen ? 'text-sm' : 'text-base'} text-gray-500 text-center leading-6`}>
                {activeTab === "unread"
                  ? "You're all caught up! All messages have been read."
                  : "Start a new conversation by tapping the + button below."
                }
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredChats}
              renderItem={renderItem}
              contentContainerStyle={{ paddingBottom: 100 }}
              showsVerticalScrollIndicator={false}
              keyExtractor={(item) => item.friendId.toString()}
            />
          )}
        </View>

        {/* New Chat Floating Button */}
        <View className={`absolute ${isSmallScreen ? 'bottom-5 right-5' : 'bottom-6 right-6'}`}>
          <TouchableOpacity
            className={`${isSmallScreen ? 'w-14 h-14 rounded-2xl' : 'w-16 h-16 rounded-2xl'} bg-blue-600 justify-center items-center shadow-2xl shadow-blue-600/30`}
            onPress={() => navigation.navigate("NewChatScreen")}
          >
            <Ionicons name="add" size={isSmallScreen ? 24 : 28} color="white" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}