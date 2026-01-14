import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useEffect, useMemo, useState } from "react";

type AuthContextType = {
  userId: string | null;
  isLoading: boolean;
  signUp: (id: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearAllData: () => Promise<void>; // NEW: Clear all app data
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
export const USER_ID_KEY = "userId";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedId = await AsyncStorage.getItem(USER_ID_KEY);
        setUserId(storedId);
        console.log("✅ AuthProvider: Loaded userId:", storedId);
      } catch (error) {
        console.warn("Error loading userId", error);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const signUp = async (id: string) => {
    console.log("✅ AuthProvider: Signing up user:", id);
    await AsyncStorage.setItem(USER_ID_KEY, id);
    setUserId(id);
  };

  const clearAllData = async () => {
    console.log("🧹 AuthProvider: Clearing all user data");
    try {
      // Clear AsyncStorage
      const keys = await AsyncStorage.getAllKeys();
      await AsyncStorage.multiRemove(keys);
      
      // Clear React state (force re-render)
      setUserId(null);
      
      console.log("✅ All user data cleared successfully");
    } catch (error) {
      console.error("Error clearing data:", error);
    }
  };

  const signOut = async () => {
    console.log("🚪 AuthProvider: Signing out user:", userId);
    await clearAllData(); // Clear everything
  };

  const value = useMemo(
    () => ({ userId, isLoading, signUp, signOut, clearAllData }),
    [userId, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};