// firebase/db.ts
import { db } from "./firebaseConfig";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where
} from "firebase/firestore";

// 🧑‍💼 Usuarios
export const addUser = async (data: any) => {
  await addDoc(collection(db, "users"), data);
};

export const getUsers = async () => {
  const snapshot = await getDocs(collection(db, "users"));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

// 📥 Ingresos
export const addIngreso = async (data: any) => {
  await addDoc(collection(db, "ingresos"), data);
};

export const getIngresosByUser = async (uid: string) => {
  const q = query(collection(db, "ingresos"), where("uid", "==", uid));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

// 📤 Egresos
export const addEgreso = async (data: any) => {
  await addDoc(collection(db, "egresos"), data);
};

export const getEgresosByUser = async (uid: string) => {
  const q = query(collection(db, "egresos"), where("uid", "==", uid));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

// 🏷️ Categorías
export const addCategoria = async (data: any) => {
  await addDoc(collection(db, "categorias"), data);
};

export const getCategorias = async () => {
  const snapshot = await getDocs(collection(db, "categorias"));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

// ✏️ Actualizar documento
export const updateDocument = async (col: string, id: string, data: any) => {
  await updateDoc(doc(db, col, id), data);
};

// 🗑️ Eliminar documento
export const deleteDocument = async (col: string, id: string) => {
  await deleteDoc(doc(db, col, id));
};
