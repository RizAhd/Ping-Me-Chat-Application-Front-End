// Add WebSocket message handler for profile updates
import { useEffect, useState } from "react";
import { useWebSocket } from "./WebSocketProvider";
import { Chat, User, WSResponse } from "./chat";

export function useSingleChat(friendId: number) {
  const { socket, sendMessage } = useWebSocket();
  const [messages, setMessage] = useState<Chat[]>([]);
  const [friend, setFriend] = useState<User>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!socket) {
      console.log("❌ useSingleChat: Socket not available");
      return;
    }

    console.log("🔍 useSingleChat: Fetching data for friend", friendId);
    
    // Send requests
    sendMessage({ type: "get_single_chat", friendId });
    sendMessage({ type: "get_friend_data", friendId });
    setIsLoading(true);

    const onMessage = (event: MessageEvent) => {
      console.log("📨 useSingleChat: Received message:", event.data);
      
      try {
        const response: WSResponse = JSON.parse(event.data);
        
        if (response.type === "single_chat") {
          console.log("✅ useSingleChat: Received chat history:", response.payload?.length, "messages");
          setMessage(response.payload || []);
        }
        
        if (response.type === "friend_data") {
          console.log("✅ useSingleChat: Received friend data:", response.payload);
          setFriend(response.payload);
          setIsLoading(false);
        }
        
        if (response.type === "new_message" && response.payload.to.id === friendId) {
          console.log("📩 useSingleChat: New message received");
          setMessage((prev) => [response.payload, ...prev]);
        }
        
      } catch (error) {
        console.error("❌ useSingleChat: Error parsing message:", error);
      }
    };

    socket.addEventListener("message", onMessage);

    return () => {
      socket.removeEventListener("message", onMessage);
      console.log("🧹 useSingleChat: Cleanup");
    };
  }, [socket, friendId]);

  return { 
    messages, 
    friend, 
    isLoading,
    refresh: () => {
      if (socket) {
        sendMessage({ type: "get_single_chat", friendId });
        sendMessage({ type: "get_friend_data", friendId });
      }
    }
  };
}