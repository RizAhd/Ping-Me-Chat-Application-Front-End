import { useEffect, useState } from "react";
import { Chat, WSResponse } from "./chat";
import { useWebSocket } from "./WebSocketProvider";

export function useChatList(): Chat[] {
  const { socket, sendMessage, isConnected, userId } = useWebSocket();
  const [chatList, setChatList] = useState<Chat[]>([]);

  useEffect(() => {
    console.log("🔍 useChatList: Socket status", {
      socketExists: !!socket,
      isConnected,
      userId,
      socketReadyState: socket?.readyState
    });

    if (!socket || !isConnected || userId === 0) {
      console.log("❌ useChatList: Cannot send message - missing requirements");
      return;
    }

    // Wait for socket to be fully open
    if (socket.readyState !== WebSocket.OPEN) {
      console.log("⏳ useChatList: Socket not open, waiting...");
      const onOpen = () => {
        console.log("✅ useChatList: Socket opened, sending get_chat_list");
        sendMessage({ type: "get_chat_list" });
        socket.removeEventListener('open', onOpen);
      };
      socket.addEventListener('open', onOpen);
    } else {
      console.log("🚀 useChatList: Sending get_chat_list message");
      sendMessage({ type: "get_chat_list" });
    }

    const onMessage = (event: MessageEvent) => {
      console.log("📨 useChatList: Received WebSocket message:", event.data);
      
      try {
        const response: WSResponse = JSON.parse(event.data);
        console.log("📊 useChatList: Parsed response type:", response.type);
        
        if (response.type === "friend_list") {
          console.log("✅ useChatList: Received friend_list payload:", response.payload);
          console.log("📈 useChatList: Number of chats:", response.payload?.length || 0);
          setChatList(response.payload || []);
        } else {
          console.log("⚠️ useChatList: Ignoring message type:", response.type);
        }
      } catch (error) {
        console.error("❌ useChatList: Failed to parse WebSocket message:", error);
      }
    };

    socket.addEventListener("message", onMessage);
    
    return () => {
      console.log("🧹 useChatList: Cleaning up event listeners");
      socket.removeEventListener("message", onMessage);
    };
  }, [socket, isConnected, userId, sendMessage]);

  console.log("📋 useChatList: Current chatList state:", chatList);
  return chatList;
}