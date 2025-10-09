// firebase/firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Configuración de tu app Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBrwRAjjffu6IPPdH1shvvupnuckV0BNDY",
  authDomain: "cashepo-35d56.firebaseapp.com",
  projectId: "cashepo-35d56",
  storageBucket: "cashepo-35d56.firebasestorage.app",
  messagingSenderId: "433456810555",
  appId: "1:433456810555:web:fa340202737790df92ea1e",
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Exportar la instancia de Firestore
export const db = getFirestore(app);
export const auth = getAuth(app);
