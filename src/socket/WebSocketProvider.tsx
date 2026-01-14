import React, { createContext, useContext, useEffect, useRef, useState } from "react";

interface WebSocketContextValue {
  socket: WebSocket | null;
  isConnected: boolean;
  userId: number;
  sendMessage: (data: any) => void;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';
}

const WebSocketContext = createContext<WebSocketContextValue | null>(null);

// Message queue for when WebSocket is not ready
const messageQueue: Array<{data: any, timestamp: number}> = [];
const MAX_QUEUE_SIZE = 50;
const QUEUE_EXPIRY_MS = 10000; // 10 seconds

export const WebSocketProvider: React.FC<{ children: React.ReactNode; userId: number }> = ({
  children,
  userId,
}) => {
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectAttemptRef = useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    console.log("🔌 WebSocketProvider: User ID changed to", userId);

    if (userId === 0 || userId === null) {
      console.log("❌ WebSocketProvider: Invalid userId, cleaning up");
      cleanupWebSocket();
      setConnectionStatus('disconnected');
      return;
    }

    connectWebSocket();

    return () => {
      console.log("🧹 WebSocketProvider: Cleaning up for user change");
      cleanupWebSocket();
    };
  }, [userId]);

  const connectWebSocket = () => {
    cleanupWebSocket();
    
    if (userId === 0) return;
    
    console.log("🔗 Connecting WebSocket for user", userId);
    setConnectionStatus('connecting');
    
    // IMPORTANT: Use lowercase 'userid' to match backend
    const wsUrl = `${process.env.EXPO_PUBLIC_WS_URL}/PingME/chat?userid=${userId}`;
    console.log("🌐 WebSocket URL:", wsUrl);
    
    try {
      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;

      socket.onopen = () => {
        console.log("✅ WebSocket Connected for user", userId);
        setConnectionStatus('connected');
        reconnectAttemptRef.current = 0;
        
        // Process any queued messages
        processMessageQueue();
      };

      socket.onmessage = (event) => {
        console.log("📨 WebSocket Message Received (length:", event.data.length, "chars)");
      };

      socket.onclose = (event) => {
        console.log("🔒 WebSocket Closed for user", userId, "Code:", event.code, "Reason:", event.reason);
        setConnectionStatus('disconnected');
        
        // Auto-reconnect with exponential backoff
        if (userId > 0 && reconnectAttemptRef.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttemptRef.current), 10000);
          console.log(`🔄 Reconnecting attempt ${reconnectAttemptRef.current + 1}/${maxReconnectAttempts} in ${delay}ms`);
          
          reconnectAttemptRef.current++;
          reconnectTimeoutRef.current = setTimeout(connectWebSocket, delay);
        }
      };

      socket.onerror = (error: any) => {
        console.error("💥 WebSocket Error for user", userId, ":", error?.message || error);
        setConnectionStatus('error');
      };
    } catch (error) {
      console.error("❌ Failed to create WebSocket:", error);
      setConnectionStatus('error');
    }
  };

  const cleanupWebSocket = () => {
    if (socketRef.current) {
      console.log("🧹 Closing WebSocket");
      socketRef.current.close();
      socketRef.current = null;
    }
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    // Clear message queue on cleanup
    messageQueue.length = 0;
  };

  const processMessageQueue = () => {
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      return;
    }
    
    const now = Date.now();
    const validMessages = messageQueue.filter(msg => now - msg.timestamp < QUEUE_EXPIRY_MS);
    
    console.log(`📤 Processing ${validMessages.length} queued messages`);
    
    validMessages.forEach(({ data }) => {
      sendMessageDirect(data);
    });
    
    // Clear processed messages
    messageQueue.length = 0;
  };

  const sendMessageDirect = (data: any) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      const message = JSON.stringify({ ...data, userId });
      console.log("📤 Sending WebSocket message:", data.type);
      socketRef.current.send(message);
      return true;
    }
    return false;
  };

  const sendMessage = (data: any) => {
    // Try to send immediately
    if (sendMessageDirect(data)) {
      return;
    }
    
    // Queue the message if WebSocket is not ready
    console.log("⏳ WebSocket not ready, queuing message:", data.type);
    
    // Clean old messages from queue
    const now = Date.now();
    const expiredIndex = messageQueue.findIndex(msg => now - msg.timestamp > QUEUE_EXPIRY_MS);
    if (expiredIndex !== -1) {
      messageQueue.splice(0, expiredIndex + 1);
    }
    
    // Add to queue if not full
    if (messageQueue.length < MAX_QUEUE_SIZE) {
      messageQueue.push({ data, timestamp: now });
    } else {
      console.warn("⚠️ Message queue full, dropping message:", data.type);
    }
  };

  return (
    <WebSocketContext.Provider
      value={{
        socket: socketRef.current,
        isConnected: connectionStatus === 'connected',
        userId,
        sendMessage,
        connectionStatus,
      }}
    >
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => {
  const ctx = useContext(WebSocketContext);
  if (!ctx) throw new Error("useWebSocket must be used inside WebSocketProvider");
  return ctx;
};