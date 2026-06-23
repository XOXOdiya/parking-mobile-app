import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  useWindowDimensions,
} from "react-native";
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";

export default function MyBookingsScreen() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert("Error", "You must be logged in to view bookings.");
      return;
    }

    const q = query(collection(db, "Bookings"), where("userId", "==", user.uid));

    // ✅ Firestore real-time listener with offline support
    const unsubscribe = onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snapshot) => {
        const bookingsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBookings(bookingsData);
        setLoading(false);

        // 👇 detect offline cached data
        if (snapshot.metadata.fromCache) {
          console.log("⚠️ Showing cached bookings (offline mode)");
        } else {
          console.log("✅ Showing live Firestore bookings");
        }
      },
      (error) => {
        console.error("Error fetching bookings:", error);
        Alert.alert("Error", "Failed to fetch bookings.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const cancelBooking = async (booking) => {
    try {
      await deleteDoc(doc(db, "Bookings", booking.id));

      if (booking.spotId) {
        await updateDoc(doc(db, "Parkingspots", booking.spotId), {
          isavailable: true,
        });
      }

      Alert.alert("Success", "Booking canceled.");
    } catch (error) {
      console.error("Error canceling booking:", error);
      Alert.alert("Error", "Failed to cancel booking.");
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  if (bookings.length === 0) {
    return (
      <View style={styles.center}>
        <Text>No bookings found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Bookings</Text>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        numColumns={isLandscape ? 2 : 1}
        key={isLandscape ? "landscape" : "portrait"}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.card, isLandscape && styles.cardLandscape]}>
            <Text style={styles.spotTitle}>{item.spotName}</Text>

            <View style={styles.row}>
              <MaterialIcons name="attach-money" size={20} color="#2563EB" />
              <Text style={styles.detail}>{item.price}/hr</Text>
            </View>

            <View style={styles.row}>
              <Ionicons name="card-outline" size={20} color="#374151" />
              <Text style={styles.detail}>{item.paymentMethod}</Text>
            </View>

            <View style={styles.row}>
              <Ionicons name="checkmark-circle" size={20} color="#16A34A" />
              <Text style={[styles.detail, { color: "#16A34A" }]}>
                Confirmed
              </Text>
            </View>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() =>
                Alert.alert(
                  "Cancel Booking",
                  "Are you sure you want to cancel this booking?",
                  [
                    { text: "No" },
                    { text: "Yes", onPress: () => cancelBooking(item) },
                  ]
                )
              }
            >
              <Text style={styles.cancelButtonText}>Cancel Booking</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    margin: 15,
    textAlign: "center",
    color: "#1E3A8A",
  },
  list: { padding: 10 },
  card: {
    flex: 1,
    backgroundColor: "#f9f9f9",
    padding: 15,
    borderRadius: 10,
    margin: 5,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardLandscape: {
    flexBasis: "48%",
  },
  spotTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 6 },
  row: { flexDirection: "row", alignItems: "center", marginVertical: 4 },
  detail: { marginLeft: 6, fontSize: 15, color: "#374151" },
  cancelButton: {
    marginTop: 10,
    backgroundColor: "#de2626ff",
    padding: 10,
    borderRadius: 6,
    alignItems: "center",
  },
  cancelButtonText: { color: "#fff", fontWeight: "bold" },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
