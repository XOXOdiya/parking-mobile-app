import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { MaterialIcons, FontAwesome5, Ionicons } from "@expo/vector-icons";

export default function HomeScreen({ navigation }) {
  const [location, setLocation] = useState(null);
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height; 

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        alert("Permission to access location was denied");
        return;
      }
      let currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation.coords);
    })();
  }, []);

  return (
    <View style={[styles.container, isLandscape && styles.containerLandscape]}>
      {/* Title */}
      <View style={styles.headerRow}>
        <MaterialIcons name="local-parking" size={28} color="#1E3A8A" />
        <Text style={styles.title}>ParkYourCar</Text>
      </View>

      {/* Map Section */}
      {location && (
        <MapView
          style={[styles.map, isLandscape && styles.mapLandscape]}
          initialRegion={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          <Marker
            coordinate={{
              latitude: location.latitude,
              longitude: location.longitude,
            }}
            title="You are here"
            description="Current location"
          />
        </MapView>
      )}

      {/* Menu Section */}
      <View style={[styles.menu, isLandscape && styles.menuLandscape]}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("ParkingSpots")}
        >
          <Ionicons name="car-outline" size={20} color="#fff" />
          <Text style={styles.buttonText}>View Parking Spots</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("MyBookings")}
        >
          <FontAwesome5 name="clipboard-list" size={18} color="#fff" />
          <Text style={styles.buttonText}>My Bookings</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("Profile")}
        >
          <Ionicons name="person-circle-outline" size={20} color="#fff" />
          <Text style={styles.buttonText}>Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logout}
          onPress={() => navigation.replace("Login")}
        >
          <MaterialIcons name="logout" size={20} color="#fff" />
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  containerLandscape: {
    flexDirection: "row", 
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginLeft: 8,
    color: "#1E3A8A",
  },
  map: { flex: 1, margin: 10, borderRadius: 8 },
  mapLandscape: {
    flex: 2, // 
  },
  menu: { padding: 20 },
  menuLandscape: {
    flex: 1,
    justifyContent: "center",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2e78c7ff",
    padding: 14,
    marginVertical: 8,
    borderRadius: 4,
  },
  logout: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#d23939ff",
    padding: 14,
    marginVertical: 8,
    borderRadius: 4,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
    marginLeft: 8,
  },
});
