import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  Text,
  View,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Animated,
  Easing,
} from "react-native";
import "../../global.css";
import {
  ALERT_TYPE,
  AlertNotificationRoot,
  Toast,
} from "react-native-alert-notification";
import { useTheme } from "../theme/ThemeProvider";
import { useState, useRef, useEffect } from "react";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStack } from "../../App";
import { useNavigation } from "@react-navigation/native";
import { useUserRegistration } from "../components/UserContext";
import { validateFirstName, validateLastName } from "../util/Validation";

type SignUpProps = NativeStackNavigationProp<RootStack, "SignUpScreen">;

export default function SignUpScreen() {
  const navigation = useNavigation<SignUpProps>();
  const { applied } = useTheme();
  const { userData, setUserData } = useUserRegistration();
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState({ firstName: false, lastName: false });

  // Animations
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoRotate = useRef(new Animated.Value(0)).current;
  const bubble1 = useRef(new Animated.Value(0)).current;
  const bubble2 = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(20)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Logo animation
    Animated.parallel([
      Animated.spring(logoScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
      Animated.timing(logoRotate, { toValue: 1, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();

    // Bubbles
    Animated.stagger(200, [
      Animated.spring(bubble1, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
      Animated.spring(bubble2, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
    ]).start();

    // Slide + fade
    Animated.parallel([
      Animated.timing(slideUp, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(fadeIn, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();

    // Pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.03, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleContinue = () => {
    setLoading(true);
    const firstNameError = validateFirstName(userData.firstName);
    const lastNameError = validateLastName(userData.lastName);

    if (firstNameError) {
      Toast.show({ type: ALERT_TYPE.WARNING, title: "First Name Error", textBody: firstNameError, autoClose: 4000 });
    } else if (lastNameError) {
      Toast.show({ type: ALERT_TYPE.WARNING, title: "Last Name Error", textBody: lastNameError, autoClose: 4000 });
    } else {
      navigation.navigate("ContactScreen");
    }

    setLoading(false);
  };

  const rotateInterpolate = logoRotate.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  const backgroundColor = applied === "light" ? "#f0f4f8" : "#0a0f1c";
  const cardBg = applied === "light" ? "rgba(255,255,255,0.95)" : "rgba(30,41,59,0.95)";
  const borderColor = applied === "light" ? "rgba(226,232,240,0.8)" : "rgba(51,65,85,0.6)";
  const textColor = applied === "light" ? "#1f2937" : "#f1f5f9";

  return (
    <AlertNotificationRoot>
      <KeyboardAvoidingView
        behavior={Platform.OS === "android" ? "padding" : "height"}
        keyboardVerticalOffset={60}
        style={{ flex: 1, backgroundColor }}
      >
        {/* Background Bubbles */}
        <Animated.View style={{ position: "absolute", top: "15%", left: "10%", opacity: bubble1, transform: [{ scale: bubble1 }] }}>
          <View style={{ width: 40, height: 30, backgroundColor: applied === "light" ? 'rgba(59,130,246,0.1)' : 'rgba(96,165,250,0.1)', borderRadius: 18, borderBottomLeftRadius: 4 }} />
        </Animated.View>
        <Animated.View style={{ position: "absolute", top: "25%", right: "15%", opacity: bubble2, transform: [{ scale: bubble2 }] }}>
          <View style={{ width: 35, height: 25, backgroundColor: applied === "light" ? 'rgba(34,197,94,0.1)' : 'rgba(74,222,128,0.1)', borderRadius: 16, borderBottomRightRadius: 4 }} />
        </Animated.View>

        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 16 }} showsVerticalScrollIndicator={false}>
          <StatusBar hidden />

          {/* Header */}
          <View style={{ alignItems: "center", marginBottom: 32 }}>
            <Animated.View style={{ transform: [{ scale: logoScale }, { rotate: rotateInterpolate }], marginBottom: 12 }}>
              <View style={{ width: 60, height: 60, backgroundColor: "#2563eb", borderRadius: 20, justifyContent: "center", alignItems: "center", shadowColor: "#2563eb", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 }}>
                <View style={{ width: 24, height: 18, borderWidth: 2, borderColor: "white", borderRadius: 8, borderBottomLeftRadius: 2, justifyContent: "center", alignItems: "center" }}>
                  <View style={{ width: 8, height: 2, backgroundColor: "white", borderRadius: 1, position: "absolute", bottom: 3, left: 3 }} />
                </View>
              </View>
            </Animated.View>

            <Animated.View style={{ opacity: fadeIn, transform: [{ translateY: slideUp }], alignItems: "center" }}>
              <Text style={{ fontWeight: "900", fontSize: 32, color: "#2563eb", textAlign: "center", marginBottom: 4 }}>PingMe</Text>
              <Text style={{ fontWeight: "700", fontSize: 20, color: textColor, textAlign: "center", marginBottom: 2 }}>Join the Conversation</Text>
              <Text style={{ fontWeight: "400", fontSize: 12, color: applied === "light" ? "#6b7280" : "#94a3b8", textAlign: "center" }}>Start chatting with friends and family</Text>
            </Animated.View>
          </View>

          {/* Form */}
          <Animated.View style={{ opacity: fadeIn, transform: [{ translateY: slideUp }], backgroundColor: cardBg, borderRadius: 16, padding: 20, borderWidth: 1, borderColor, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 4 }}>
            
            {/* First Name */}
            <Text style={{ color: textColor, fontSize: 12, fontWeight: "600", marginBottom: 6 }}> First Name</Text>
            <Animated.View style={{ transform: [{ scale: pulseAnim }], borderWidth: 2, borderColor: isFocused.firstName ? "#2563eb" : borderColor, borderRadius: 12, backgroundColor: applied === "light" ? 'rgba(248,250,252,0.8)' : 'rgba(30,41,59,0.8)', overflow: "hidden", marginBottom: 12 }}>
              <TextInput
                value={userData.firstName}
                onChangeText={(text) => setUserData(prev => ({ ...prev, firstName: text }))}
                onFocus={() => setIsFocused(prev => ({ ...prev, firstName: true }))}
                onBlur={() => setIsFocused(prev => ({ ...prev, firstName: false }))}
                placeholder="Enter first name"
                placeholderTextColor={applied === "light" ? "#9ca3af" : "#6b7280"}
                style={{ paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, fontWeight: "500", color: textColor }}
              />
            </Animated.View>

            {/* Last Name */}
            <Text style={{ color: textColor, fontSize: 12, fontWeight: "600", marginBottom: 6 }}>Last Name</Text>
            <Animated.View style={{ transform: [{ scale: pulseAnim }], borderWidth: 2, borderColor: isFocused.lastName ? "#2563eb" : borderColor, borderRadius: 12, backgroundColor: applied === "light" ? 'rgba(248,250,252,0.8)' : 'rgba(30,41,59,0.8)', overflow: "hidden", marginBottom: 12 }}>
              <TextInput
                value={userData.lastName}
                onChangeText={(text) => setUserData(prev => ({ ...prev, lastName: text }))}
                onFocus={() => setIsFocused(prev => ({ ...prev, lastName: true }))}
                onBlur={() => setIsFocused(prev => ({ ...prev, lastName: false }))}
                placeholder="Enter last name"
                placeholderTextColor={applied === "light" ? "#9ca3af" : "#6b7280"}
                style={{ paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, fontWeight: "500", color: textColor }}
              />
            </Animated.View>

            {/* Progress */}
            <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", marginBottom: 20, gap: 4 }}>
              <View style={{ width: 24, height: 3, backgroundColor: "#2563eb", borderRadius: 2 }} />
              <View style={{ width: 3, height: 3, backgroundColor: "#d1d5db", borderRadius: 2 }} />
              <View style={{ width: 3, height: 3, backgroundColor: "#d1d5db", borderRadius: 2 }} />
              <View style={{ width: 3, height: 3, backgroundColor: "#d1d5db", borderRadius: 2 }} />
            </View>

            {/* Buttons */}
            <Pressable onPress={handleContinue} disabled={loading} style={{ backgroundColor: loading ? "#93c5fd" : "#2563eb", height: 48, justifyContent: "center", alignItems: "center", borderRadius: 24, marginBottom: 12 }}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ fontSize: 18, fontWeight: "700", color: "#fff" }}>Start</Text>}
            </Pressable>

            <Pressable onPress={() => navigation.navigate("SignInScreen")} style={{ height: 44, justifyContent: "center", alignItems: "center", borderRadius: 22, borderWidth: 1.5, borderColor: "#2563eb" }}>
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#2563eb" }}>Already have an account? Sign In</Text>
            </Pressable>

            {/* Footer */}
            <View style={{ marginTop: 16, alignItems: "center" }}>
              <Text style={{ fontSize: 10, color: applied === "light" ? "#9ca3af" : "#6b7280", textAlign: "center", lineHeight: 14 }}>
                By continuing, you agree to our <Text style={{ color: "#3b82f6", fontWeight: "600" }}>Terms</Text> and <Text style={{ color: "#3b82f6", fontWeight: "600" }}>Privacy</Text>
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AlertNotificationRoot>
  );
}
