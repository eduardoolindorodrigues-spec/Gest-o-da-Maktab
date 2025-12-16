import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBe0yAbQTm6bxFe6kGHD_pqfaUXQbS0cJs",
  authDomain: "maktab-online-9a64d.firebaseapp.com",
  projectId: "maktab-online-9a64d",
  storageBucket: "maktab-online-9a64d.firebasestorage.app",
  messagingSenderId: "392515299573",
  appId: "1:392515299573:web:f55856dd87bf58e7bf7dbc",
  measurementId: "G-9S9D0E6N5W"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);