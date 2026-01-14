import React, { createContext, useContext, useEffect, useRef, useState } from "react";

interface WebSocketContextValue {
  socket: WebSocket | null;
  isConnected: boolean;
  userId: number;
  sendMessage: (data: any) => void;
}

const WebSocketContext = createContext<WebSocketContextValue | null>(null);

export const WebSocketProvider: React.FC<{ children: React.ReactNode; userId: number }> = ({
  children,
  userId,
}) => {
  const [isConnected, setConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    console.log("🔌 WebSocketProvider: User ID changed to", userId);

    if (userId === 0) {
      console.log("❌ WebSocketProvider: User ID is 0, not connecting");
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
        setConnected(false);
      }
      return;
    }

    const connect = () => {
      console.log("🔗 Attempting WebSocket connection for user", userId);
      
      // IMPORTANT: Use lowercase 'userid' to match backend
      const wsUrl = `${process.env.EXPO_PUBLIC_WS_URL}/PingME/chat?userid=${userId}`;
      console.log("🌐 Connecting to:", wsUrl);
      
      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;

      socket.onopen = () => {
        console.log("✅ WebSocket Connected for user", userId);
        console.log("📡 Ready State:", socket.readyState);
        setConnected(true);
        if (reconnectRef.current) {
          clearTimeout(reconnectRef.current);
          reconnectRef.current = null;
        }
      };

      socket.onmessage = (event) => {
        console.log("📨 WebSocket Message Received:", event.data);
      };

      socket.onclose = (event) => {
        console.log("🔒 WebSocket Closed for user", userId, "Code:", event.code, "Reason:", event.reason);
        setConnected(false);
        
        // Auto-reconnect only if userId is valid
        if (userId > 0) {
          console.log("🔄 Attempting reconnect in 3 seconds...");
          reconnectRef.current = setTimeout(connect, 3000);
        }
      };

      socket.onerror = (error: any) => {
        console.error("💥 WebSocket Error for user", userId, ":", error?.message || error);
        setConnected(false);
        socket.close();
      };
    };

    connect();

    return () => {
      console.log("🧹 WebSocketProvider: Cleaning up connection for user", userId);
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
      if (reconnectRef.current) {
        clearTimeout(reconnectRef.current);
        reconnectRef.current = null;
      }
      setConnected(false);
    };
  }, [userId]);

  const sendMessage = (data: any) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      console.log("📤 Sending WebSocket message:", data);
      socketRef.current.send(JSON.stringify({ ...data, userId }));
    } else {
      console.error("❌ WebSocket not connected. Message not sent:", data);
      console.log("🔍 Socket state:", {
        exists: !!socketRef.current,
        readyState: socketRef.current?.readyState,
        isConnected
      });
    }
  };

  return (
    <WebSocketContext.Provider
      value={{
        socket: socketRef.current,
        isConnected,
        userId,
        sendMessage,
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