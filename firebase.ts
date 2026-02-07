
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyC3rduyS2-gORrkKuvaEAnBF3k1zFI_n1A",
  authDomain: "pipchaser-dcce9.firebaseapp.com",
  projectId: "pipchaser-dcce9",
  storageBucket: "pipchaser-dcce9.firebasestorage.app",
  messagingSenderId: "624260735191",
  appId: "1:624260735191:web:70374361d18756fdbd5092",
  measurementId: "G-B38938MRPT"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
