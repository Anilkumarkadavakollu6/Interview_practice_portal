import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyC9GynEvKyFMDlDa4LCwvKDSO4LIuNwwvg",
  authDomain: "interviewai-500b9.firebaseapp.com",
  projectId: "interviewai-500b9",
  storageBucket: "interviewai-500b9.firebasestorage.app",
  messagingSenderId: "495754488754",
  appId: "1:495754488754:web:db34d887a82d60856812ab",
  measurementId: "G-425TE7W7HH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Authentication and Export for your AuthCard
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Custom helper function to trigger the popup
export const signInWithGooglePopup = () => signInWithPopup(auth, googleProvider);