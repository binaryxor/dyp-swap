import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyD1t2v1bfxWJHec-vwwahZ7mZrSVbazwv0",
  authDomain: "market-a750a.firebaseapp.com",
  projectId: "market-a750a",
  storageBucket: "market-a750a.firebasestorage.app",
  messagingSenderId: "954927944062",
  appId: "1:954927944062:web:2fedc2841f40699e22632f"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);