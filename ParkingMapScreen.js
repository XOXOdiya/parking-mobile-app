// ParkingMapScreen.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Platform,
  ScrollView,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import {
  MaterialIcons,
  FontAwesome5,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

export default function ParkingMapScreen({ route, navigation }) {
  const { spot } = route.params;

  const openDirections = () => {
    const scheme = Platform.select({
      ios: "maps:0,0?q=",
      android: "geo:0,0?q=",
    });
    const latLng = `${spot.latitude},${spot.longitude}`;
    const label = encodeURIComponent(spot.name || "Parking Spot");
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`,
    });
    Linking.openURL(url);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Map Preview */}
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: spot.latitude,
          longitude: spot.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        <Marker
          coordinate={{ latitude: spot.latitude, longitude: spot.longitude }}
          title={spot.name}
          description="Parking Location"
        />
      </MapView>

      {/* Spot Details */}
      <View style={styles.detailsCard}>
        <Text style={styles.spotName}>{spot.name}</Text>

        <View style={styles.row}>
          <MaterialIcons name="attach-money" size={20} color="#374151" />
          <Text style={styles.price}>{spot.price}/hr</Text>
        </View>

        <View style={styles.row}>
          {spot.isavailable ? (
            <>
              <MaterialIcons name="check-circle" size={20} color="#10B981" />
              <Text style={[styles.status, styles.available]}>Available</Text>
            </>
          ) : (
            <>
              <MaterialIcons name="cancel" size={20} color="#EF4444" />
              <Text style={[styles.status, styles.booked]}>Booked</Text>
            </>
          )}
        </View>
      </View>

      {/* Instructions */}
      <View style={styles.instructionBox}>
        <View style={styles.row}>
          <Ionicons name="information-circle" size={20} color="#1F2937" />
          <Text style={styles.instructionTitle}>Parking Instructions</Text>
        </View>
        <Text style={styles.instructionText}>
          • Please arrive at least 10 minutes early.{"\n"}
          • Carry your booking ID for verification.{"\n"}
          • Follow parking staff instructions upon arrival.{"\n"}
          • Ensure your vehicle is locked securely.{"\n"}
          • Contact support if you face any issues.
        </Text>
      </View>

      {/* Buttons */}
      {spot.isavailable ? (
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.bookButton}
            onPress={() => navigation.navigate("Payment", { spot })}
          >
            <FontAwesome5
              name="car"
              size={18}
              color="#fff"
              style={{ marginRight: 6 }}
            />
            <Text style={styles.buttonText}>Book Now</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.directionButton} onPress={openDirections}>
            <MaterialCommunityIcons
              name="map-marker-path"
              size={20}
              color="#fff"
              style={{ marginRight: 6 }}
            />
            <Text style={styles.buttonText}>Get Directions</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.bookButton, { backgroundColor: "#9CA3AF" }]}
            disabled
          >
            <FontAwesome5
              name="ban"
              size={18}
              color="#fff"
              style={{ marginRight: 6 }}
            />
            <Text style={styles.buttonText}>Not Available</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.directionButton} onPress={openDirections}>
            <MaterialCommunityIcons
              name="map-marker-path"
              size={20}
              color="#fff"
              style={{ marginRight: 6 }}
            />
            <Text style={styles.buttonText}>Get Directions</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6" },
  map: {
    width: "100%",
    height: 250,
    borderRadius: 12,
    marginVertical: 12,
  },
  detailsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    marginBottom: 16,
  },
  spotName: { fontSize: 22, fontWeight: "700", color: "#111827", marginBottom: 6 },
  row: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  price: { fontSize: 18, marginLeft: 6, color: "#374151" },
  status: { fontSize: 16, marginLeft: 6, fontWeight: "600" },
  available: { color: "#10B981" },
  booked: { color: "#EF4444" },
  instructionBox: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 20,
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 6,
    color: "#1F2937",
  },
  instructionText: { fontSize: 15, lineHeight: 22, color: "#4B5563", marginTop: 8 },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginHorizontal: 16,
    marginBottom: 30,
  },
  bookButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#10B981",
    padding: 14,
    marginRight: 8,
    borderRadius: 8,
  },
  directionButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#2e78c7ff",
    padding: 14,
    marginLeft: 8,
    borderRadius: 8,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
