import { Text, TouchableOpacity, View, StatusBar } from "react-native";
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

  const getThemeIcon = (option: ThemeOption) => {
    switch (option) {
      case 'light':
        return 'sunny';
      case 'dark':
        return 'moon';
      case 'system':
        return 'phone-portrait';
      default:
        return 'settings';
    }
  };

  const getThemeDescription = (option: ThemeOption) => {
    switch (option) {
      case 'light':
        return 'Always use light mode';
      case 'dark':
        return 'Always use dark mode';
      case 'system':
        return 'Follow system settings';
    }
  };

  // Theme colors
  const colors = {
    background: applied === "dark" ? "#0f172a" : "#f8fafc",
    card: applied === "dark" ? "#1e293b" : "#ffffff",
    text: applied === "dark" ? "#ffffff" : "#1e293b",
    subtext: applied === "dark" ? "#94a3b8" : "#64748b",
    border: applied === "dark" ? "#334155" : "#e2e8f0",
    primary: "#2563eb",
    primaryLight: applied === "dark" ? "#1e40af" : "#dbeafe",
    iconBg: applied === "dark" ? "#334155" : "#f1f5f9",
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar 
        barStyle={applied === "dark" ? "light-content" : "dark-content"}
        backgroundColor={applied === "dark" ? "#1e293b" : "#ffffff"}
      />
      
      {/* Header */}
      <View style={{ padding: 20, paddingTop: 32 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24 }}>
          <TouchableOpacity 
            style={{ padding: 8, marginRight: 16 }}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          
          <View>
            <Text style={{ 
              fontSize: 28, 
              fontWeight: '700', 
              color: colors.text,
              marginBottom: 4 
            }}>
              Settings
            </Text>
            <Text style={{ 
              fontSize: 14, 
              color: colors.subtext 
            }}>
              Customize your app
            </Text>
          </View>
        </View>
      </View>

      {/* Theme Section */}
      <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
        <Text style={{ 
          fontSize: 16, 
          fontWeight: '600', 
          color: colors.text,
          marginBottom: 16 
        }}>
          Theme
        </Text>
        
        <View style={{ gap: 12 }}>
          {options.map((option) => (
            <TouchableOpacity
              key={option}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: colors.card,
                borderRadius: 12,
                padding: 16,
                borderWidth: preference === option ? 2 : 1,
                borderColor: preference === option ? colors.primary : colors.border,
              }}
              onPress={() => setPreference(option)}
            >
              <View style={{
                width: 40,
                height: 40,
                borderRadius: 8,
                backgroundColor: preference === option ? colors.primary : colors.iconBg,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 12,
              }}>
                <Ionicons 
                  name={getThemeIcon(option) as any} 
                  size={20} 
                  color={preference === option ? "#ffffff" : colors.subtext} 
                />
              </View>
              
              <View style={{ flex: 1 }}>
                <Text style={{ 
                  fontSize: 16, 
                  fontWeight: '600', 
                  color: colors.text,
                  marginBottom: 2 
                }}>
                  {option.charAt(0).toUpperCase() + option.slice(1)} Mode
                </Text>
                <Text style={{ 
                  fontSize: 14, 
                  color: colors.subtext 
                }}>
                  {getThemeDescription(option)}
                </Text>
              </View>

              {preference === option && (
                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Other Settings */}
      <View style={{ paddingHorizontal: 20 }}>
        <Text style={{ 
          fontSize: 16, 
          fontWeight: '600', 
          color: colors.text,
          marginBottom: 16 
        }}>
          Preferences
        </Text>

        <View style={{ gap: 12 }}>
          {/* Notifications */}
          <TouchableOpacity style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.card,
            borderRadius: 12,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
          }}>
            <View style={{
              width: 40,
              height: 40,
              borderRadius: 8,
              backgroundColor: colors.iconBg,
              justifyContent: 'center',
              alignItems: 'center',
              marginRight: 12,
            }}>
              <Ionicons name="notifications" size={20} color={colors.primary} />
            </View>
            
            <View style={{ flex: 1 }}>
              <Text style={{ 
                fontSize: 16, 
                fontWeight: '600', 
                color: colors.text 
              }}>
                Notifications
              </Text>
              <Text style={{ 
                fontSize: 14, 
                color: colors.subtext 
              }}>
                Manage notification preferences
              </Text>
            </View>
            
            <Ionicons name="chevron-forward" size={20} color={colors.subtext} />
          </TouchableOpacity>

          {/* Privacy */}
          <TouchableOpacity style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.card,
            borderRadius: 12,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
          }}>
            <View style={{
              width: 40,
              height: 40,
              borderRadius: 8,
              backgroundColor: colors.iconBg,
              justifyContent: 'center',
              alignItems: 'center',
              marginRight: 12,
            }}>
              <Ionicons name="shield-checkmark" size={20} color={colors.primary} />
            </View>
            
            <View style={{ flex: 1 }}>
              <Text style={{ 
                fontSize: 16, 
                fontWeight: '600', 
                color: colors.text 
              }}>
                Privacy & Security
              </Text>
              <Text style={{ 
                fontSize: 14, 
                color: colors.subtext 
              }}>
                Control your privacy settings
              </Text>
            </View>
            
            <Ionicons name="chevron-forward" size={20} color={colors.subtext} />
          </TouchableOpacity>

          {/* Sign Out */}
          <TouchableOpacity 
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: colors.card,
              borderRadius: 12,
              padding: 16,
              borderWidth: 1,
              borderColor: colors.border,
            }}
            onPress={() => navigation.navigate("SignOutScreen")}
          >
            <View style={{
              width: 40,
              height: 40,
              borderRadius: 8,
              backgroundColor: '#fef2f2',
              justifyContent: 'center',
              alignItems: 'center',
              marginRight: 12,
            }}>
              <Ionicons name="log-out" size={20} color="#ef4444" />
            </View>
            
            <View style={{ flex: 1 }}>
              <Text style={{ 
                fontSize: 16, 
                fontWeight: '600', 
                color: "#ef4444" 
              }}>
                Sign Out
              </Text>
              <Text style={{ 
                fontSize: 14, 
                color: colors.subtext 
              }}>
                Sign out of your account
              </Text>
            </View>
            
            <Ionicons name="chevron-forward" size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>

      {/* App Info */}
      <View style={{ 
        flex: 1, 
        justifyContent: 'flex-end', 
        padding: 20,
        paddingBottom: 32 
      }}>
        <Text style={{ 
          fontSize: 14, 
          color: colors.subtext,
          textAlign: 'center',
          marginBottom: 4 
        }}>
          PingMe v1.0.0
        </Text>
        <Text style={{ 
          fontSize: 12, 
          color: colors.subtext,
          textAlign: 'center',
          opacity: 0.7 
        }}>
          Made with ❤️ for better conversations
        </Text>
      </View>
    </SafeAreaView>
  );
}