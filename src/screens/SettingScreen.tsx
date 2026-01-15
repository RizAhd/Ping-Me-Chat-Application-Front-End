import { useState } from "react";
import { 
  Text, 
  TouchableOpacity, 
  View, 
  StatusBar, 
  ScrollView,
  Switch,
  Platform
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeOption, useTheme } from "../theme/ThemeProvider";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStack } from "../../App";
import { Ionicons } from "@expo/vector-icons";

const options: ThemeOption[] = ["light", "dark", "system"];
type SettingScreenProp = NativeStackNavigationProp<RootStack, "SettingScreen">;

export default function SettingScreen() {
  const { preference, applied, setPreference } = useTheme();
  const navigation = useNavigation<SettingScreenProp>();
  
  // Settings state
  const [notifications, setNotifications] = useState(true);
  const [messageSounds, setMessageSounds] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);

  const isDark = applied === "dark";
  
  // Theme colors
  const colors = {
    background: isDark ? "#0a0a0a" : "#f5f5f7",
    surface: isDark ? "#1a1a1a" : "#ffffff",
    surfaceElevated: isDark ? "#252525" : "#ffffff",
    text: isDark ? "#ffffff" : "#000000",
    textSecondary: isDark ? "#a1a1a6" : "#6c6c70",
    border: isDark ? "#3a3a3c" : "#e5e5ea",
    primary: "#007AFF",
    primaryLight: isDark ? "#0a84ff" : "#e3f2ff",
    danger: "#ff3b30",
    success: "#34c759",
    accent: "#5856d6",
  };

  const handleSignOut = () => {
    // Add your sign out logic here
    navigation.navigate("SignOutScreen");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar 
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={colors.background}
      />
      
      {/* Header */}
      <View style={{ 
        paddingHorizontal: 20, 
        paddingTop: Platform.OS === 'ios' ? 10 : 20,
        paddingBottom: 20,
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity 
              style={{ 
                width: 40, 
                height: 40, 
                borderRadius: 12, 
                backgroundColor: isDark ? '#2c2c2e' : '#f2f2f7',
                justifyContent: 'center', 
                alignItems: 'center',
                marginRight: 16
              }}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </TouchableOpacity>
            
            <View>
              <Text style={{ 
                fontSize: 28, 
                fontWeight: '700', 
                color: colors.text,
                letterSpacing: -0.5
              }}>
                Settings
              </Text>
            </View>
          </View>
          
          <TouchableOpacity style={{ padding: 8 }}>
            <Ionicons name="help-circle-outline" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Theme Section */}
        <View style={{ padding: 20 }}>
          <Text style={{ 
            fontSize: 13, 
            fontWeight: '600', 
            color: colors.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: 0.8,
            marginBottom: 16
          }}>
            Appearance
          </Text>
          
          <View style={{ 
            backgroundColor: colors.surfaceElevated, 
            borderRadius: 16,
            overflow: 'hidden'
          }}>
            {options.map((option, index) => (
              <TouchableOpacity
                key={option}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 18,
                  paddingHorizontal: 20,
                  borderBottomWidth: index < options.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                  backgroundColor: preference === option ? colors.primaryLight : 'transparent',
                }}
                onPress={() => setPreference(option)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    backgroundColor: preference === option ? colors.primary : colors.border,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 16,
                  }}>
                    <Ionicons 
                      name={option === 'light' ? 'sunny' : option === 'dark' ? 'moon' : 'phone-portrait'} 
                      size={18} 
                      color={preference === option ? "#ffffff" : colors.textSecondary} 
                    />
                  </View>
                  
                  <View>
                    <Text style={{ 
                      fontSize: 17, 
                      fontWeight: '600', 
                      color: colors.text,
                      marginBottom: 2 
                    }}>
                      {option.charAt(0).toUpperCase() + option.slice(1)} Mode
                    </Text>
                    <Text style={{ 
                      fontSize: 14, 
                      color: colors.textSecondary,
                      letterSpacing: -0.2 
                    }}>
                      {option === 'system' ? 'Follow device settings' : `Always ${option}`}
                    </Text>
                  </View>
                </View>

                {preference === option && (
                  <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notifications Section */}
        <View style={{ padding: 20, paddingTop: 0 }}>
          <Text style={{ 
            fontSize: 13, 
            fontWeight: '600', 
            color: colors.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: 0.8,
            marginBottom: 16
          }}>
            Notifications
          </Text>
          
          <View style={{ 
            backgroundColor: colors.surfaceElevated, 
            borderRadius: 16,
            overflow: 'hidden'
          }}>
            {/* Enable Notifications */}
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 18,
              paddingHorizontal: 20,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: '#ffd60a',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 16,
                }}>
                  <Ionicons name="notifications" size={18} color="#000000" />
                </View>
                
                <View>
                  <Text style={{ 
                    fontSize: 17, 
                    fontWeight: '600', 
                    color: colors.text 
                  }}>
                    Push Notifications
                  </Text>
                  <Text style={{ 
                    fontSize: 14, 
                    color: colors.textSecondary,
                    letterSpacing: -0.2 
                  }}>
                    New messages and updates
                  </Text>
                </View>
              </View>
              
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#ffffff"
              />
            </View>

            {/* Message Sounds */}
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 18,
              paddingHorizontal: 20,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: colors.accent,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 16,
                }}>
                  <Ionicons name="volume-high" size={18} color="#ffffff" />
                </View>
                
                <View>
                  <Text style={{ 
                    fontSize: 17, 
                    fontWeight: '600', 
                    color: colors.text 
                  }}>
                    Message Sounds
                  </Text>
                  <Text style={{ 
                    fontSize: 14, 
                    color: colors.textSecondary,
                    letterSpacing: -0.2 
                  }}>
                Play sound for new messages
                  </Text>
                </View>
              </View>
              
              <Switch
                value={messageSounds}
                onValueChange={setMessageSounds}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#ffffff"
              />
            </View>

            {/* Read Receipts */}
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 18,
              paddingHorizontal: 20,
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: colors.success,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 16,
                }}>
                  <Ionicons name="checkmark-done" size={18} color="#ffffff" />
                </View>
                
                <View>
                  <Text style={{ 
                    fontSize: 17, 
                    fontWeight: '600', 
                    color: colors.text 
                  }}>
                    Read Receipts
                  </Text>
                  <Text style={{ 
                    fontSize: 14, 
                    color: colors.textSecondary,
                    letterSpacing: -0.2 
                  }}>
                    Show when messages are read
                  </Text>
                </View>
              </View>
              
              <Switch
                value={readReceipts}
                onValueChange={setReadReceipts}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#ffffff"
              />
            </View>
          </View>
        </View>

        {/* Privacy Section */}
        <View style={{ padding: 20, paddingTop: 0 }}>
          <Text style={{ 
            fontSize: 13, 
            fontWeight: '600', 
            color: colors.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: 0.8,
            marginBottom: 16
          }}>
            Privacy
          </Text>
          
          <View style={{ 
            backgroundColor: colors.surfaceElevated, 
            borderRadius: 16,
            overflow: 'hidden'
          }}>
            <TouchableOpacity style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 18,
              paddingHorizontal: 20,
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: '#ff9500',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 16,
                }}>
                  <Ionicons name="shield-checkmark" size={18} color="#ffffff" />
                </View>
                
                <View>
                  <Text style={{ 
                    fontSize: 17, 
                    fontWeight: '600', 
                    color: colors.text 
                  }}>
                    Privacy & Security
                  </Text>
                  <Text style={{ 
                    fontSize: 14, 
                    color: colors.textSecondary,
                    letterSpacing: -0.2 
                  }}>
                    Control your privacy settings
                  </Text>
                </View>
              </View>
              
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Support Section */}
        <View style={{ padding: 20, paddingTop: 0 }}>
          <Text style={{ 
            fontSize: 13, 
            fontWeight: '600', 
            color: colors.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: 0.8,
            marginBottom: 16
          }}>
            Support
          </Text>
          
          <View style={{ 
            backgroundColor: colors.surfaceElevated, 
            borderRadius: 16,
            overflow: 'hidden',
            marginBottom: 24
          }}>
            <TouchableOpacity style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 18,
              paddingHorizontal: 20,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: '#5ac8fa',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 16,
                }}>
                  <Ionicons name="help-circle" size={18} color="#ffffff" />
                </View>
                
                <Text style={{ 
                  fontSize: 17, 
                  fontWeight: '600', 
                  color: colors.text 
                }}>
                  Help & Support
                </Text>
              </View>
              
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 18,
              paddingHorizontal: 20,
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: '#ff2d55',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 16,
                }}>
                  <Ionicons name="star" size={18} color="#ffffff" />
                </View>
                
                <Text style={{ 
                  fontSize: 17, 
                  fontWeight: '600', 
                  color: colors.text 
                }}>
                  Rate PingMe
                </Text>
              </View>
              
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity 
          style={{
            marginHorizontal: 20,
            marginTop: 10,
            backgroundColor: colors.surfaceElevated,
            borderRadius: 16,
            padding: 18,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: colors.danger,
          }}
          onPress={handleSignOut}
        >
          <Text style={{ 
            fontSize: 17, 
            fontWeight: '700', 
            color: colors.danger 
          }}>
            Sign Out
          </Text>
        </TouchableOpacity>

        {/* App Info */}
        <View style={{ 
          alignItems: 'center', 
          marginTop: 40,
          paddingHorizontal: 20 
        }}>
          <Text style={{ 
            fontSize: 15, 
            color: colors.textSecondary,
            marginBottom: 8,
            letterSpacing: -0.2
          }}>
            PingMe v1.0.0
          </Text>
          <Text style={{ 
            fontSize: 13, 
            color: colors.textSecondary,
            opacity: 0.7,
            textAlign: 'center',
            letterSpacing: -0.2
          }}>
            Secure messaging for everyone
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}