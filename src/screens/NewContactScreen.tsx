import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { 
  Pressable, 
  Text, 
  View, 
  StatusBar, 
  ScrollView,
  TextInput,
  ActivityIndicator
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RootStack } from "../../App";
import { useNavigation } from "@react-navigation/native";
import { useLayoutEffect, useState } from "react";
import { Feather, Ionicons } from "@expo/vector-icons";
import { ALERT_TYPE, Toast } from "react-native-alert-notification";
import { useSendNewContact } from "../socket/UseSendNewContact";

type NewContactScreenProp = NativeStackNavigationProp<
  RootStack,
  "NewContactScreen"
>;

export default function NewContactScreen() {
  const navigation = useNavigation<NewContactScreenProp>();
  
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const newContact = useSendNewContact();
  const sendNewContact = newContact.sendNewContact;

  // Format phone number as user types (7X XXX XXXX)
  const formatPhoneNumber = (text: string) => {
    // Remove all non-digits
    const digits = text.replace(/\D/g, '');
    
    // Limit to 10 digits (including country code 94)
    const limitedDigits = digits.slice(0, 10);
    
    // Format: 77 123 4567
    let formatted = '';
    if (limitedDigits.length > 0) {
      formatted = limitedDigits;
      if (limitedDigits.length > 2) {
        formatted = `${limitedDigits.slice(0, 2)} ${limitedDigits.slice(2)}`;
      }
      if (limitedDigits.length > 5) {
        formatted = `${limitedDigits.slice(0, 2)} ${limitedDigits.slice(2, 5)} ${limitedDigits.slice(5)}`;
      }
    }
    
    return formatted;
  };

  const handlePhoneChange = (text: string) => {
    const formatted = formatPhoneNumber(text);
    setPhoneNo(formatted);
  };

  const validateForm = () => {
    // Validate first name (required, min 2 chars)
    if (!firstName.trim()) {
      Toast.show({
        type: ALERT_TYPE.WARNING,
        title: "First Name Required",
        textBody: "Please enter a first name",
        autoClose: 4000,
      });
      return false;
    }
    
    if (firstName.trim().length < 2) {
      Toast.show({
        type: ALERT_TYPE.WARNING,
        title: "First Name Too Short",
        textBody: "First name must be at least 2 characters",
        autoClose: 4000,
      });
      return false;
    }

    // Validate last name (required, min 2 chars)
    if (!lastName.trim()) {
      Toast.show({
        type: ALERT_TYPE.WARNING,
        title: "Last Name Required",
        textBody: "Please enter a last name",
        autoClose: 4000,
      });
      return false;
    }

    if (lastName.trim().length < 2) {
      Toast.show({
        type: ALERT_TYPE.WARNING,
        title: "Last Name Too Short",
        textBody: "Last name must be at least 2 characters",
        autoClose: 4000,
      });
      return false;
    }

    // Validate phone number (exactly 10 digits after formatting)
    const digits = phoneNo.replace(/\D/g, '');
    if (digits.length !== 9) {
      Toast.show({
        type: ALERT_TYPE.WARNING,
        title: "Invalid Phone Number",
        textBody: "Phone number must be 9 digits (including country code)",
        autoClose: 4000,
      });
      return false;
    }

    // Validate phone starts with 7 (Sri Lanka mobile numbers)
    if (!digits.startsWith('7')) {
      Toast.show({
        type: ALERT_TYPE.WARNING,
        title: "Invalid Mobile Number",
        textBody: "Mobile number must start with 7",
        autoClose: 4000,
      });
      return false;
    }

    return true;
  };

  const handleSaveContact = async () => {
    if (!validateForm()) return;
    
    setIsLoading(true);
    try {
      // Remove spaces from phone number for storage
      const phoneDigits = phoneNo.replace(/\D/g, '');
      
      await sendNewContact({
        id: 0,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        countryCode: "+94",
        contactNo: phoneDigits, // Store without formatting
        createdAt: "",
        updatedAt: "",
        status: "",
      });
      
      Toast.show({
        type: ALERT_TYPE.SUCCESS,
        title: "Success!",
        textBody: "Contact saved successfully",
        autoClose: 2000,
      });
      
      // Reset form and navigate back after delay
      setTimeout(() => {
        setFirstName("");
        setLastName("");
        setPhoneNo("");
        navigation.goBack();
      }, 1500);
      
    } catch (error) {
      Toast.show({
        type: ALERT_TYPE.DANGER,
        title: "Error",
        textBody: "Failed to save contact. Please try again.",
        autoClose: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      title: "",
      headerLeft: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 8 }}>
          <Pressable
            style={{ 
              padding: 8,
              marginRight: 12,
            }}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#2563eb" />
          </Pressable>
          <View>
            <Text style={{ 
              fontSize: 20, 
              fontWeight: '700', 
              color: '#1e293b',
            }}>
              Add New Contact
            </Text>
          </View>
        </View>
      ),
      headerStyle: {
        backgroundColor: '#ffffff',
   
      },
    });
  }, [navigation]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor="#ffffff"
      />
      
      <ScrollView 
        contentContainerStyle={{ flexGrow: 1, padding: 20 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ alignItems: 'center', marginBottom: 30, marginTop: 10 }}>
          <View style={{ 
            width: 60, 
            height: 60, 
            backgroundColor: '#2563eb', 
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
          }}>
            <Feather name="user-plus" size={28} color="white" />
          </View>
          
          <Text style={{ 
            fontSize: 22, 
            fontWeight: '700', 
            color: '#1e293b',
            marginBottom: 4,
          }}>
            Add New Contact
          </Text>
          <Text style={{ 
            fontSize: 14, 
            color: '#64748b',
            textAlign: 'center',
          }}>
            Add someone to your PingMe contacts
          </Text>
        </View>

        {/* Form */}
        <View style={{ gap: 20 }}>
          {/* First Name */}
          <View>
            <Text style={{ 
              color: '#374151', 
              fontWeight: '600', 
              fontSize: 14, 
              marginBottom: 8, 
            }}>
              First Name
            </Text>
            <View style={{ 
              flexDirection: 'row', 
              alignItems: 'center', 
              borderRadius: 12, 
              borderWidth: 1,
              paddingHorizontal: 16,
              backgroundColor: '#ffffff',
              borderColor: '#e2e8f0',
              height: 52,
            }}>
              <Feather name="user" size={20} color="#64748b" />
              <TextInput
                style={{ 
                  flex: 1, 
                  marginLeft: 12, 
                  fontSize: 16, 
                  color: '#1e293b', 
                  height: '100%',
                }}
                placeholder="Enter first name"
                placeholderTextColor="#9ca3af"
                value={firstName}
                onChangeText={setFirstName}
                maxLength={30}
              />
            </View>
          </View>

          {/* Last Name */}
          <View>
            <Text style={{ 
              color: '#374151', 
              fontWeight: '600', 
              fontSize: 14, 
              marginBottom: 8, 
            }}>
              Last Name
            </Text>
            <View style={{ 
              flexDirection: 'row', 
              alignItems: 'center', 
              borderRadius: 12, 
              borderWidth: 1,
              paddingHorizontal: 16,
              backgroundColor: '#ffffff',
              borderColor: '#e2e8f0',
              height: 52,
            }}>
              <Feather name="users" size={20} color="#64748b" />
              <TextInput
                style={{ 
                  flex: 1, 
                  marginLeft: 12, 
                  fontSize: 16, 
                  color: '#1e293b', 
                  height: '100%',
                }}
                placeholder="Enter last name"
                placeholderTextColor="#9ca3af"
                value={lastName}
                onChangeText={setLastName}
                maxLength={30}
              />
            </View>
          </View>

          {/* Phone Number */}
          <View>
            <Text style={{ 
              color: '#374151', 
              fontWeight: '600', 
              fontSize: 14, 
              marginBottom: 8, 
            }}>
              Phone Number
            </Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {/* Country Code - Fixed */}
              <View style={{ 
                flexDirection: 'row', 
                alignItems: 'center', 
                borderRadius: 12, 
                borderWidth: 1,
                paddingHorizontal: 16,
                backgroundColor: '#ffffff',
                borderColor: '#e2e8f0',
                height: 52,
                justifyContent: 'center',
                minWidth: 80,
              }}>
                <Feather name="phone" size={20} color="#64748b" />
                <Text style={{ 
                  fontWeight: '600', 
                  color: '#2563eb', 
                  fontSize: 16, 
                  marginLeft: 12 
                }}>
                  +94
                </Text>
              </View>

              {/* Phone Input */}
              <View style={{ flex: 1 }}>
                <View style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  borderRadius: 12, 
                  borderWidth: 1,
                  paddingHorizontal: 16,
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  height: 52,
                }}>
                  <TextInput
                    style={{ 
                      flex: 1, 
                      fontSize: 16, 
                      color: '#1e293b', 
                      height: '100%',
                    }}
                    placeholder="77 123 456"
                    placeholderTextColor="#9ca3af"
                    inputMode="tel"
                    value={phoneNo}
                    onChangeText={handlePhoneChange}
                    maxLength={11} // 2 digits + space + 3 digits + space + 4 digits
                    keyboardType="phone-pad"
                  />
                </View>
              </View>
            </View>
            <Text style={{ 
              fontSize: 12, 
              color: '#64748b', 
              marginTop: 6,
              marginLeft: 4,
            }}>
              Format: 77 123 4567
            </Text>
          </View>
        </View>

        {/* Buttons */}
        <View style={{ marginTop: 40, gap: 12 }}>
          {/* Save Button */}
          <Pressable
            onPress={handleSaveContact}
            disabled={isLoading}
            style={{
              backgroundColor: isLoading ? '#93c5fd' : '#2563eb',
              height: 52,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 14,
            }}
          >
            {isLoading ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <Text style={{
                fontSize: 16,
                fontWeight: '700',
                color: '#ffffff',
              }}>
                SAVE CONTACT
              </Text>
            )}
          </Pressable>

          {/* Cancel Button */}
          <Pressable
            onPress={() => navigation.goBack()}
            style={{
              height: 48,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 12,
              borderWidth: 1,
              borderColor: '#2563eb',
            }}
          >
            <Text style={{
              fontSize: 15,
              fontWeight: '600',
              color: '#2563eb',
            }}>
              CANCEL
            </Text>
          </Pressable>
        </View>

        {/* Info Text */}
        <Text style={{
          color: '#9ca3af',
          fontSize: 12,
          textAlign: 'center',
          marginTop: 30,
          lineHeight: 18,
        }}>
          Contact will be added to your PingMe contacts list
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}