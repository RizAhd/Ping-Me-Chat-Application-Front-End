import { useWebSocket } from "./WebSocketProvider";

export function useSendChat() {
  const { sendMessage, isConnected, userId } = useWebSocket();

  const sendChat = (toUserId: number, message: string) => {
    console.log("📤 useSendChat: Attempting to send message", {
      fromUserId: userId,
      toUserId,
      message,
      isConnected
    });

    if (!isConnected) {
      console.error("❌ useSendChat: Cannot send - WebSocket not connected");
      throw new Error("WebSocket not connected");
    }

    if (!userId || userId === 0) {
      console.error("❌ useSendChat: Cannot send - invalid userId");
      throw new Error("Invalid user ID");
    }

    if (!toUserId || toUserId === 0) {
      console.error("❌ useSendChat: Cannot send - invalid toUserId");
      throw new Error("Invalid recipient ID");
    }

    if (!message || message.trim() === "") {
      console.error("❌ useSendChat: Cannot send - empty message");
      throw new Error("Message cannot be empty");
    }

    console.log("✅ useSendChat: Sending message via WebSocket");
    sendMessage({
      type: "send_message",
      toUserId: toUserId,
      message: message.trim(),
    });
    
    return true;
  };

  return sendChat;
}