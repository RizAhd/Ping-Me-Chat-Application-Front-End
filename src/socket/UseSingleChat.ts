import { useEffect, useState } from "react";
import { useWebSocket } from "./WebSocketProvider";
import { Chat, User, WSResponse } from "./chat";

export function useSingleChat(friendId: number) {
  const { socket, sendMessage, userId } = useWebSocket();
  const [messages, setMessages] = useState<Chat[]>([]);
  const [friend, setFriend] = useState<User>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    console.log("💬 useSingleChat: Friend ID changed to", friendId);
    console.log("💬 useSingleChat: Current user ID", userId);
    console.log("💬 useSingleChat: Socket status", socket?.readyState);

    if (!socket || !userId || userId === 0) {
      console.log("❌ useSingleChat: Cannot fetch - missing socket or userId");
      return;
    }

    // Wait for socket to be open
    if (socket.readyState !== WebSocket.OPEN) {
      console.log("⏳ useSingleChat: Socket not open, waiting...");
      const onOpen = () => {
        console.log("✅ useSingleChat: Socket opened, fetching chat data");
        fetchChatData();
        socket.removeEventListener('open', onOpen);
      };
      socket.addEventListener('open', onOpen);
      return () => socket.removeEventListener('open', onOpen);
    } else {
      fetchChatData();
    }

    function fetchChatData() {
      setIsLoading(true);
      console.log("📡 useSingleChat: Fetching chat history for friend", friendId);
      sendMessage({ type: "get_single_chat", friendId });
      
      console.log("👤 useSingleChat: Fetching friend data for", friendId);
      sendMessage({ type: "get_friend_data", friendId });
    }

    const onMessage = (event: MessageEvent) => {
      try {
        const response: WSResponse = JSON.parse(event.data);
        console.log("📨 useSingleChat: Received message type", response.type);

        if (response.type === "single_chat") {
          console.log("💬 useSingleChat: Received chat history", response.payload?.length || 0, "messages");
          setMessages(response.payload || []);
          setIsLoading(false);
        }
        
        if (response.type === "friend_data") {
          console.log("👤 useSingleChat: Received friend data", response.payload);
          setFriend(response.payload);
        }
        
        if (response.type === "new_message") {
          console.log("📩 useSingleChat: New message received", response.payload);
          const newMessage = response.payload;
          
          // Check if this message belongs to current chat
          if ((newMessage.from?.id === friendId && newMessage.to?.id === userId) ||
              (newMessage.to?.id === friendId && newMessage.from?.id === userId)) {
            setMessages(prev => [newMessage, ...prev]);
            console.log("✅ useSingleChat: Added new message to chat");
          }
        }
        
      } catch (error) {
        console.error("❌ useSingleChat: Failed to parse message", error);
      }
    };

    socket.addEventListener("message", onMessage);

    return () => {
      console.log("🧹 useSingleChat: Cleaning up");
      socket.removeEventListener("message", onMessage);
    };
  }, [socket, friendId, userId, sendMessage]);

  return { messages, friend, isLoading };
}