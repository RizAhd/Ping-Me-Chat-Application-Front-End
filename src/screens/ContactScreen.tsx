import { Ionicons } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useState, useRef, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  View,
  Animated,
  Easing,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RootStack } from "../../App";
import { useNavigation } from "@react-navigation/native";
import { useUserRegistration } from "../components/UserContext";
import {
  ALERT_TYPE,
  AlertNotificationRoot,
  Toast,
} from "react-native-alert-notification";
import { validateCountryCode, validatePhoneNo } from "../util/Validation";
import { useTheme } from "../theme/ThemeProvider";

type ContactProps = NativeStackNavigationProp<RootStack, "ContactScreen">;

export default function ContactScreen() {
  const navigation = useNavigation<ContactProps>();
  const { applied } = useTheme();

  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState({
    name: "Sri Lanka",
    code: "LK",
    callingCode: "+94",
    flag: "🇱🇰",
  });

  const { userData, setUserData } = useUserRegistration();
  const [phoneNo, setPhoneNo] = useState("");

  // Animations
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoRotate = useRef(new Animated.Value(0)).current;
  const messageBubble1 = useRef(new Animated.Value(0)).current;
  const messageBubble2 = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(20)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Logo animation
    Animated.parallel([
      Animated.spring(logoScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
      Animated.timing(logoRotate, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    // Message bubble animations
    Animated.stagger(200, [
      Animated.spring(messageBubble1, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
      Animated.spring(messageBubble2, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
    ]).start();

    // Content animations
    Animated.parallel([
      Animated.timing(slideUp, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(fadeIn, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.03, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleContinue = () => {
    setLoading(true);

    const validCountryCode = validateCountryCode(selectedCountry.callingCode);
    const validPhoneNo = validatePhoneNo(phoneNo);

    if (validCountryCode) {
      Toast.show({
        type: ALERT_TYPE.WARNING,
        title: "Invalid Country Code",
        textBody: validCountryCode,
        autoClose: 4000,
      });
    } else if (validPhoneNo) {
      Toast.show({
        type: ALERT_TYPE.WARNING,
        title: "Invalid Phone Number",
        textBody: validPhoneNo,
        autoClose: 4000,
      });
    } else {
      setUserData((prev) => ({
        ...prev,
        countryCode: selectedCountry.callingCode,
        contactNo: phoneNo,
      }));
      navigation.replace("AvatarScreen");
    }

    setLoading(false);
  };

  const countries = [
    { name: "Sri Lanka", code: "LK", callingCode: "+94", flag: "🇱🇰" },
    { name: "United States", code: "US", callingCode: "+1", flag: "🇺🇸" },
    { name: "United Kingdom", code: "GB", callingCode: "+44", flag: "🇬🇧" },
    { name: "India", code: "IN", callingCode: "+91", flag: "🇮🇳" },
    { name: "Australia", code: "AU", callingCode: "+61", flag: "🇦🇺" },
    { name: "Canada", code: "CA", callingCode: "+1", flag: "🇨🇦" },
  ];

  const selectCountry = (country: any) => {
    setSelectedCountry(country);
    setShowCountryPicker(false);
  };

  const rotateInterpolate = logoRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <AlertNotificationRoot>
      <KeyboardAvoidingView
        behavior={Platform.OS === "android" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "android" ? 60 : 60}
        style={{ flex: 1, backgroundColor: applied === "light" ? "#f0f4f8" : "#0a0f1c" }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 16 }}>
          <StatusBar hidden />

          {/* Header */}
          <View style={{ alignItems: "center", marginBottom: 32 }}>
            <Animated.View style={{ transform: [{ scale: logoScale }, { rotate: rotateInterpolate }], marginBottom: 8 }}>
              <View
                style={{
                  width: 60,
                  height: 60,
                  backgroundColor: "#2563eb",
                  borderRadius: 20,
                  justifyContent: "center",
                  alignItems: "center",
                  shadowColor: "#2563eb",
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.3,
                  shadowRadius: 16,
                  elevation: 8,
                }}
              >
                <Ionicons name="call-outline" size={24} color="white" />
              </View>
            </Animated.View>

            <Animated.View style={{ opacity: fadeIn, transform: [{ translateY: slideUp }] }}>
              <Text
                style={{
                  fontWeight: "900",
                  fontSize: 32,
                  color: "#2563eb",
                  textAlign: "center",
                  marginBottom: 4,
                }}
              >
                PingMe
              </Text>
            </Animated.View>

            <Animated.View style={{ opacity: fadeIn, transform: [{ translateY: slideUp }], alignItems: "center" }}>
              <Text style={{ fontWeight: "700", fontSize: 20, color: applied === "light" ? "#1f2937" : "#f1f5f9", textAlign: "center", marginBottom: 2 }}>
                Contact Info 
              </Text>
              <Text style={{ fontSize: 12, color: applied === "light" ? "#6b7280" : "#94a3b8", textAlign: "center", maxWidth: 280 }}>
                Connect with friends using your phone number
              </Text>
            </Animated.View>
          </View>

          {/* Form */}
          <Animated.View
            style={{
              opacity: fadeIn,
              transform: [{ translateY: slideUp }],
              backgroundColor: applied === "light" ? "rgba(255,255,255,0.95)" : "rgba(30,41,59,0.95)",
              borderRadius: 16,
              padding: 20,
              borderWidth: 1,
              borderColor: applied === "light" ? "rgba(226,232,240,0.8)" : "rgba(51,65,85,0.6)",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.1,
              shadowRadius: 12,
              elevation: 4,
            }}
          >
            {/* Country Picker */}
            <View style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", marginBottom: 6, textAlign: "center" }}>Select Country</Text>
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <Pressable
                  onPress={() => setShowCountryPicker(true)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderWidth: 2,
                    borderColor: showCountryPicker ? "#2563eb" : applied === "light" ? "#e2e8f0" : "#475569",
                    borderRadius: 12,
                    backgroundColor: applied === "light" ? "rgba(248,250,252,0.8)" : "rgba(30,41,59,0.8)",
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                    <Text style={{ fontSize: 18, marginRight: 8 }}>{selectedCountry.flag}</Text>
                    <Text style={{ fontSize: 14, fontWeight: "600", color: applied === "light" ? "#1f2937" : "#f1f5f9", flex: 1 }}>
                      {selectedCountry.name} ({selectedCountry.callingCode})
                    </Text>
                  </View>
                  <Ionicons name="chevron-down" size={16} color={applied === "light" ? "#64748b" : "#94a3b8"} />
                </Pressable>
              </Animated.View>

              {/* Country Modal */}
              {showCountryPicker && (
                <View
                  style={{
                    position: "absolute",
                    top: 70,
                    left: 0,
                    right: 0,
                    zIndex: 50,
                    backgroundColor: applied === "light" ? "white" : "#1e293b",
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: applied === "light" ? "#e2e8f0" : "#374151",
                    maxHeight: 200,
                    overflow: "hidden",
                  }}
                >
                  <ScrollView>
                    {countries.map((country) => (
                      <Pressable
                        key={country.code}
                        onPress={() => selectCountry(country)}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          paddingHorizontal: 14,
                          paddingVertical: 12,
                          borderBottomWidth: 1,
                          borderBottomColor: applied === "light" ? "#f1f5f9" : "#334155",
                          backgroundColor: selectedCountry.code === country.code ? (applied === "light" ? "#eff6ff" : "#1e3a8a") : "transparent",
                        }}
                      >
                        <Text style={{ fontSize: 16, marginRight: 10, width: 24 }}>{country.flag}</Text>
                        <Text style={{ fontSize: 14, fontWeight: "500", color: applied === "light" ? "#1f2937" : "#f1f5f9", flex: 1 }}>{country.name}</Text>
                        <Text style={{ fontSize: 13, color: applied === "light" ? "#64748b" : "#94a3b8", fontWeight: "600" }}>{country.callingCode}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* Phone Number Input */}
            <View style={{ marginBottom: 20 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", marginBottom: 6, textAlign: "center" }}>Phone Number</Text>
              <View style={{ flexDirection: "row", gap: 12 }}>
                {/* Country Code */}
                <Animated.View style={{ transform: [{ scale: pulseAnim }], flex: 1 }}>
                  <View
                    style={{
                      borderWidth: 2,
                      borderColor: isFocused ? "#2563eb" : applied === "light" ? "#e2e8f0" : "#475569",
                      borderRadius: 12,
                      backgroundColor: applied === "light" ? "rgba(248,250,252,0.8)" : "rgba(30,41,59,0.8)",
                      overflow: "hidden",
                    }}
                  >
                    <TextInput
                      inputMode="tel"
                      style={{ height: 44, fontSize: 14, fontWeight: "600", color: applied === "light" ? "#1e40af" : "#60a5fa", textAlign: "center", backgroundColor: "transparent" }}
                      value={selectedCountry.callingCode}
                      editable={false}
                    />
                  </View>
                </Animated.View>

                {/* Phone Number */}
                <Animated.View style={{ transform: [{ scale: pulseAnim }], flex: 2 }}>
                  <View
                    style={{
                      borderWidth: 2,
                      borderColor: isFocused ? "#2563eb" : applied === "light" ? "#e2e8f0" : "#475569",
                      borderRadius: 12,
                      backgroundColor: applied === "light" ? "rgba(248,250,252,0.8)" : "rgba(30,41,59,0.8)",
                      flexDirection: "row",
                      alignItems: "center",
                    }}
                  >
                    <TextInput
                      keyboardType="number-pad"
                      value={phoneNo}
                      onChangeText={(text) => {
                        const cleaned = text.replace(/[^0-9]/g, "");
                        if (cleaned.length <= 9) setPhoneNo(cleaned);
                      }}
                      placeholder="77 123 456"
                      onFocus={() => setIsFocused(true)}
                      onBlur={() => setIsFocused(false)}
                      style={{ flex: 1, height: 44, fontSize: 14, fontWeight: "500", paddingHorizontal: 14, color: applied === "light" ? "#1f2937" : "#f1f5f9" }}
                    />
                    <Ionicons name="phone-portrait-outline" size={16} color={isFocused ? "#3b82f6" : "#94a3b8"} style={{ marginRight: 14 }} />
                  </View>
                </Animated.View>
              </View>
              <Text style={{ fontSize: 11, color: applied === "light" ? "#6b7280" : "#9ca3b8", marginTop: 6, textAlign: "center" }}>
                Enter your phone number to connect with friends
              </Text>
            </View>

            {/* Continue Button */}
            <Pressable
              onPress={handleContinue}
              disabled={loading}
              style={{
                backgroundColor: loading ? "#93c5fd" : "#2563eb",
                height: 48,
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 24,
                marginBottom: 12,
              }}
            >
              {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={{ color: "#fff", fontWeight: "800", fontSize: 17 }}>Continue</Text>}
            </Pressable>

            {/* Skip
            <Pressable
              onPress={() => navigation.replace("AvatarScreen")}
              style={{ height: 44, justifyContent: "center", alignItems: "center", borderRadius: 22, borderWidth: 1.5, borderColor: "#2563eb" }}
            >
              <Text style={{ color: "#2563eb", fontWeight: "600", fontSize: 13 }}>Skip for now</Text>
            </Pressable> */}

            {/* Footer */}
            <View style={{ marginTop: 16, alignItems: "center" }}>
              <Text style={{ fontSize: 10, color: applied === "light" ? "#9ca3af" : "#6b7280", textAlign: "center", lineHeight: 14 }}>
                Your phone number is used only for verification.{'\n'}We never share your contacts with third parties.
              </Text>
            </View>
          </Animated.View>
        </ScrollView>

        {/* Country Picker Backdrop */}
        {showCountryPicker && (
          <Pressable style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.3)", zIndex: 40 }} onPress={() => setShowCountryPicker(false)} />
        )}
      </KeyboardAvoidingView>

    </AlertNotificationRoot>
  );
}
