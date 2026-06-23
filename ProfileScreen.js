// ProfileScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { auth } from "../firebase";
import { updateProfile } from "firebase/auth";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";

export default function ProfileScreen({ navigation }) {
  const [profileImage, setProfileImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const user = auth.currentUser;

  // Load profile image from Firebase Auth
  useEffect(() => {
    if (user?.photoURL) {
      setProfileImage(user.photoURL);
    }
  }, [user]);

  // Pick image
  const pickImage = async (fromCamera = false) => {
    try {
      let result;
      if (fromCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permission required", "Camera access is needed!");
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.85,
        });
      } else {
        const { status } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permission required", "Gallery access is needed!");
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.85,
        });
      }

      if (!result.canceled) {
        await uploadImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Image picking failed:", error);
      Alert.alert("Error", "Could not select image.");
    }
  };

  // Upload image to Cloudinary
  const uploadImage = async (uri) => {
    try {
      setLoading(true);

      let formData = new FormData();
      formData.append("file", {
        uri,
        type: "image/jpeg",
        name: "profile.jpg",
      });
      formData.append("upload_preset", "profile_pics"); // 🔹 your unsigned upload preset name

      const response = await fetch(
        "https://api.cloudinary.com/v1_1/djnlw5owu/image/upload", // 🔹 your Cloudinary cloud name
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();
      if (data.secure_url) {
        setProfileImage(data.secure_url);

        // ✅ Correct Firebase update method
        await updateProfile(user, { photoURL: data.secure_url });

        Alert.alert("✅ Success", "Profile picture updated!");
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      console.error("Upload failed:", error);
      Alert.alert("Error", "Upload failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    Alert.alert("Confirm Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await auth.signOut();
          navigation.replace("Login");
        },
      },
    ]);
  };

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        isTablet && styles.containerTablet,
      ]}
    >
      {/* Profile Info */}
      <View style={[styles.card, isTablet && styles.cardTablet]}>
        {loading ? (
          <ActivityIndicator size="large" color="#2563EB" />
        ) : (
          <Image
            source={
              profileImage
                ? { uri: profileImage }
                : require("../assets/default-profile.png")
            }
            style={styles.profileImage}
          />
        )}
        <Text style={styles.name}>{user?.displayName || "Guest User"}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Actions */}
      <View style={[styles.actions, isTablet && styles.actionsTablet]}>
        <Text style={styles.sectionTitle}>Profile Actions</Text>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => pickImage(false)}
        >
          <Ionicons name="images-outline" size={22} color="#2563EB" />
          <Text style={styles.actionText}>Choose from Gallery</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => pickImage(true)}
        >
          <Ionicons name="camera-outline" size={22} color="#2563EB" />
          <Text style={styles.actionText}>Take a Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.logoutButton]}
          onPress={handleLogout}
        >
          <MaterialIcons name="logout" size={22} color="#DC2626" />
          <Text style={[styles.actionText, { color: "#DC2626" }]}>
            Logout
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f9fafb",
  },
  containerTablet: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    width: "90%",
  },
  cardTablet: {
    width: "40%",
  },
  profileImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: "#2563EB",
    marginBottom: 15,
  },
  name: { fontSize: 22, fontWeight: "bold", color: "#111827" },
  email: { fontSize: 16, color: "#6b7280", marginTop: 4 },
  actions: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    width: "90%",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
  },
  actionsTablet: {
    width: "40%",
    alignSelf: "flex-start",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 15,
    color: "#374151",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
  },
  actionText: {
    marginLeft: 12,
    fontSize: 16,
    color: "#111827",
  },
  logoutButton: {
    borderBottomWidth: 0,
    marginTop: 10,
  },
});
