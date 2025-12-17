
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";

// Configuração oficial do projeto Maktab Online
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

// Ativar persistência offline para mitigar o erro de "API desativada" ou rede instável
try {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn("Múltiplas abas abertas, persistência ativada apenas em uma.");
    } else if (err.code === 'unimplemented') {
      console.warn("O navegador não suporta persistência offline.");
    }
  });
} catch (e) {
  console.error("Erro ao configurar persistência offline.");
}
