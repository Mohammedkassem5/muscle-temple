// src/lib/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    "AIzaSyB1YOSH6N0ZvTPyV-bQWJMAYOEyzdnyW_Y",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    "gym-supplements-store.firebaseapp.com",
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID || "gym-supplements-store",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    "gym-supplements-store.firebasestorage.app",
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "35238457185",
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    "1:35238457185:web:cf133871c77559a58c9f20",
  measurementId:
    import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-0DL16V0HVS",
};

// 🟢 دي الأساس
const app = initializeApp(firebaseConfig);

// 🟢 هنا نصدّر كل حاجة نحتاجها
export { app };
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
