// firebase.js
import { initializeApp, getApps } from "firebase/app";
import {
  initializeAuth,
  getReactNativePersistence,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage"; // ✅ add this

const firebaseConfig = {
  apiKey: "AIzaSyDSgwYL9mMsamIGfDofEhnI-mpbzRwpO7Y",
  authDomain: "safeparkapp-33c5b.firebaseapp.com",
  projectId: "safeparkapp-33c5b",
  storageBucket: "safeparkapp-33c5b.appspot.com",
  messagingSenderId: "1064263154575",
  appId: "1:1064263154575:web:f27dd9e49edb9c25de29fa",
  measurementId: "G-7NL63TBZFR",
};

// prevent re-initialization
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (e) {
  console.log("⚠️ Auth already initialized, using default");
  const { getAuth } = require("firebase/auth");
  auth = getAuth(app);
}

const db = getFirestore(app);
const storage = getStorage(app); // ✅ storage instance

export { app, auth, db, storage };
