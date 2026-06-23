// PaymentScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  useWindowDimensions,
} from "react-native";
import {
  addDoc,
  collection,
  doc,
  updateDoc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../firebase";

export default function PaymentScreen({ route, navigation }) {
  const { spot } = route.params || {};
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const [paymentMethod, setPaymentMethod] = useState(null);
  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvv: "",
  });

  if (!spot) {
    return (
      <View style={styles.center}>
        <Text>No spot selected</Text>
      </View>
    );
  }

  const confirmBooking = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert("Error", "You must be logged in to book.");
        return;
      }
      if (!paymentMethod) {
        Alert.alert("Error", "Please select a payment method.");
        return;
      }
      if (
        paymentMethod === "Card" &&
        (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv)
      ) {
        Alert.alert("Error", "Please enter full card details.");
        return;
      }

      // ✅ Re-check spot availability in Firestore
      const spotRef = doc(db, "Parkingspots", spot.id);
      const spotSnap = await getDoc(spotRef);

      if (!spotSnap.exists()) {
        Alert.alert("Error", "Parking spot not found.");
        return;
      }

      if (spotSnap.data().isavailable === false) {
        Alert.alert("Unavailable", "Sorry, this spot has already been booked.");
        navigation.goBack();
        return;
      }

      // ✅ Save booking in Firestore
      await addDoc(collection(db, "Bookings"), {
        userId: user.uid,
        spotId: spot.id,
        spotName: spot.name || spot.id,
        price: spot.price,
        paymentMethod,
        createdAt: serverTimestamp(),
      });

      // ✅ Update spot availability
      await updateDoc(spotRef, { isavailable: false });

      Alert.alert("Success", "Booking confirmed!");
      navigation.navigate("MainTabs", { screen: "MyBookings" });
    } catch (error) {
      console.error("Error booking spot:", error);
      Alert.alert("Error", "Booking failed.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>💳 Choose Payment Method</Text>

      {/* Payment Options */}
      <View style={[styles.paymentOptions, isLandscape && styles.row]}>
        {["Card", "UPI", "Cash"].map((method) => (
          <TouchableOpacity
            key={method}
            style={[
              styles.paymentButton,
              paymentMethod === method && styles.selectedButton,
              isLandscape && styles.paymentButtonLandscape,
            ]}
            onPress={() => setPaymentMethod(method)}
          >
            <Text
              style={[
                styles.paymentText,
                paymentMethod === method && styles.selectedText,
              ]}
            >
              {method}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Card details (only if Card is selected) */}
      {paymentMethod === "Card" && (
        <View style={styles.cardForm}>
          <TextInput
            placeholder="Card Number"
            keyboardType="numeric"
            style={styles.input}
            value={cardDetails.number}
            onChangeText={(text) =>
              setCardDetails({ ...cardDetails, number: text })
            }
          />

          <View style={styles.row}>
            <TextInput
              placeholder="Expiry (MM/YY)"
              style={[styles.input, styles.halfInput]}
              value={cardDetails.expiry}
              onChangeText={(text) =>
                setCardDetails({ ...cardDetails, expiry: text })
              }
            />
            <TextInput
              placeholder="CVV"
              secureTextEntry
              keyboardType="numeric"
              style={[styles.input, styles.halfInput]}
              value={cardDetails.cvv}
              onChangeText={(text) =>
                setCardDetails({ ...cardDetails, cvv: text })
              }
            />
          </View>
        </View>
      )}

      {/* Confirm & Cancel */}
      <TouchableOpacity style={styles.confirmButton} onPress={confirmBooking}>
        <Text style={styles.confirmText}> Confirm Payment</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.cancelText}> Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },

  row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },

  paymentOptions: { marginBottom: 20 },
  paymentButton: {
    backgroundColor: "#f2f2f2",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  paymentButtonLandscape: { flex: 1, marginHorizontal: 5 },
  selectedButton: { backgroundColor: "#2196F3" },
  paymentText: { fontWeight: "bold", textAlign: "center", color: "#000" },
  selectedText: { color: "#fff" },

  cardForm: { marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 6,
    marginBottom: 10,
    fontSize: 16,
  },
  halfInput: { flex: 1, marginHorizontal: 5 },

  confirmButton: {
    backgroundColor: "green",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  confirmText: { color: "#fff", fontWeight: "bold" },

  cancelButton: {
    backgroundColor: "red",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelText: { color: "#fff", fontWeight: "bold" },
});
