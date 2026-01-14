import { useEffect, useState, useRef } from "react";
import { Chat, WSResponse } from "./chat";
import { useWebSocket } from "./WebSocketProvider";
import AsyncStorage from "@react-native-async-storage/async-storage";

const CHAT_CACHE_KEY = (userId: number) => `chat_cache_${userId}`;

export function useChatList(): Chat[] {
  const { socket, sendMessage, isConnected, userId } = useWebSocket();
  const [chatList, setChatList] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const hasRequestedRef = useRef(false);

  // Load cached chats for current user
  useEffect(() => {
    const loadCachedChats = async () => {
      if (!userId) return;
      
      try {
        const cached = await AsyncStorage.getItem(CHAT_CACHE_KEY(userId));
        if (cached) {
          const parsed = JSON.parse(cached);
          setChatList(parsed);
          console.log("📂 Loaded cached chats for user:", userId, "count:", parsed.length);
        }
      } catch (error) {
        console.error("Error loading cached chats:", error);
      }
    };
    
    loadCachedChats();
  }, [userId]);

  // Clear cache when userId changes
  useEffect(() => {
    return () => {
      if (userId) {
        console.log("🧹 Clearing chat list state for user:", userId);
        setChatList([]);
        setIsLoading(true);
        hasRequestedRef.current = false;
      }
    };
  }, [userId]);

  useEffect(() => {
    console.log("🔍 useChatList: State check", {
      socketExists: !!socket,
      isConnected,
      userId,
      isLoading,
      hasRequested: hasRequestedRef.current
    });

    if (!socket || !isConnected || !userId || userId === 0) {
      console.log("⏳ useChatList: Waiting for connection/userId");
      return;
    }

    // Only request once per session
    if (hasRequestedRef.current) {
      console.log("⚠️ useChatList: Already requested, skipping");
      return;
    }

    const requestChatList = () => {
      console.log("🚀 useChatList: Requesting chat list for user:", userId);
      sendMessage({ type: "get_chat_list" });
      hasRequestedRef.current = true;
      setIsLoading(true);
    };

    if (socket.readyState === WebSocket.OPEN) {
      requestChatList();
    } else {
      console.log("⏳ useChatList: Socket not open, waiting...");
      const onOpen = () => {
        console.log("✅ useChatList: Socket opened, requesting chat list");
        requestChatList();
        socket.removeEventListener('open', onOpen);
      };
      socket.addEventListener('open', onOpen);
      
      return () => {
        socket.removeEventListener('open', onOpen);
      };
    }

    const onMessage = async (event: MessageEvent) => {
      try {
        const response: WSResponse = JSON.parse(event.data);
        
        if (response.type === "friend_list") {
          console.log("✅ useChatList: Received friend_list, count:", response.payload?.length || 0);
          
          // Cache the chats for this user
          if (userId && response.payload) {
            try {
              await AsyncStorage.setItem(
                CHAT_CACHE_KEY(userId), 
                JSON.stringify(response.payload)
              );
              console.log("💾 Cached chats for user:", userId);
            } catch (cacheError) {
              console.error("Error caching chats:", cacheError);
            }
          }
          
          setChatList(response.payload || []);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("❌ useChatList: Failed to parse message:", error);
        setIsLoading(false);
      }
    };

    socket.addEventListener("message", onMessage);
    
    return () => {
      socket.removeEventListener("message", onMessage);
    };
  }, [socket, isConnected, userId, sendMessage]);

  console.log("📋 useChatList: Returning", chatList.length, "chats for user:", userId);
  return chatList;
}