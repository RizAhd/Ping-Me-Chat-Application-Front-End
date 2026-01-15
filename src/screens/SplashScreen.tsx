import { useEffect } from "react";
import { StatusBar } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withDelay,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import "../../global.css";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStack } from "../../App";
import { AuthContext } from "../components/AuthProvider";
import { useContext } from "react";

type Props = NativeStackNavigationProp<RootStack, "SplashScreen">;

export default function SplashScreen() {
  const navigation = useNavigation<Props>();
  const auth = useContext(AuthContext);
  
  // Animation values
  const titleOpacity = useSharedValue(0);
  const titleScale = useSharedValue(0.9);
  const subtitleOpacity = useSharedValue(0);
  const bgPulse = useSharedValue(1);

  useEffect(() => {
    // Title animation - fade in and scale up
    titleOpacity.value = withTiming(1, { duration: 800 });
    titleScale.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.back(1)) });

    // Subtitle animation - fade in after delay
    subtitleOpacity.value = withDelay(500, withTiming(1, { duration: 600 }));

    // Background subtle pulse
    bgPulse.value = withDelay(300, 
      withTiming(1.02, { duration: 1500, easing: Easing.inOut(Easing.ease) })
    );

    // Navigate based on authentication after 1.5 seconds
    const timer = setTimeout(() => {
      if (auth?.isLoading) {
        return;
      }
      
      if (auth?.userId === null) {
        navigation.replace("SignUpScreen");
      } else {
        navigation.replace("HomeScreen");
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [navigation, auth]);

  // Animated styles
  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ scale: titleScale.value }],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
  }));

  const backgroundStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bgPulse.value }],
  }));

  return (
    <SafeAreaView className="flex-1">
      <StatusBar 
        barStyle="light-content" 
        backgroundColor="#007AFF"
        translucent={false}
      />

      {/* Blue Background with subtle animation */}
      <Animated.View 
        style={backgroundStyle}
        className="flex-1 justify-center items-center mb-1 bg-[#135be0]"
      >
        {/* Main App Name */}
        <Animated.Text 
          style={titleStyle}
          className="text-6xl font-black text-white mb-2 tracking-tight"
        >
          PingMe
        </Animated.Text>

        {/* Subtitle */}
        <Animated.Text 
          style={subtitleStyle}
          className="text-xl font-medium text-white/80 mt-4 tracking-wide"
        >
          Tap. Ping. Chat.
        </Animated.Text>

        {/* Loading indicator */}
        <Animated.View 
          style={subtitleStyle}
          className="absolute bottom-20 items-center"
        >
          <Animated.View className="w-24 h-1 bg-white/30 rounded-full overflow-hidden mt-8">
            <Animated.View 
              className="h-full bg-white rounded-full"
              style={{
                width: '90%',
              }}
            />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </SafeAreaView>
  );
}

// Add missing Easing import
import { Easing } from "react-native-reanimated";