// Add proper profile image upload function
export const uploadProfileImage = async (userId: string, imageUri: string): Promise<any> => {
  console.log("📤 Uploading profile image for user:", userId);
  
  let formData = new FormData();
  formData.append("userId", userId);
  
  // Get file extension
  const fileExtension = imageUri.split('.').pop()?.toLowerCase() || 'png';
  const mimeType = fileExtension === 'jpg' || fileExtension === 'jpeg' 
    ? 'image/jpeg' 
    : 'image/png';
  
  formData.append("profileImage", {
    uri: imageUri,
    type: mimeType,
    name: `profile.${fileExtension}`,
  } as any);

  try {
    const response = await fetch(process.env.EXPO_PUBLIC_APP_URL + "/PingME/ProfileController", {
      method: "POST",
      body: formData,
      headers: {
        'Accept': 'application/json',
      },
    });

    console.log("📥 Profile upload response status:", response.status);
    
    if (response.ok) {
      const json = await response.json();
      console.log("✅ Profile upload success:", json);
      return json;
    } else {
      console.error("❌ Profile upload failed:", response.status);
      throw new Error("Profile image upload failed");
    }
  } catch (error) {
    console.error("💥 Profile upload error:", error);
    throw error;
  }
};