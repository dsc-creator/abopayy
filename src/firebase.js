// Firebase configuration
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDFNkPhGrIMfkFAPKMYuOf46T9jw8RUVlA",
  authDomain: "abopay-53bc4.firebaseapp.com",
  projectId: "abopay-53bc4",
  storageBucket: "abopay-53bc4.firebasestorage.app",
  messagingSenderId: "923181784158",
  appId: "1:923181784158:web:2404543da727d44c53a8cf",
  measurementId: "G-MBH4KPHK5Z",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Only initialize Analytics in production (not localhost, not offline)
export let analytics = null;
isSupported().then((supported) => {
  if (supported) {
    analytics = getAnalytics(app);
  }
});

export default app;
