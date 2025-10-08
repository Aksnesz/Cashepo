// firebase/db.ts
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where
} from "firebase/firestore";
import { db } from "./firebaseConfig";

export type UserRecord = {
  id: string;
  username?: string;
  user?: string;
  email?: string;
  password?: string;
  role?: string; // normalized role
  rol?: string; // possible original field
  [key: string]: any;
};

/**
 * Busca en la colección `users` el documento con el username dado y compara la contraseña.
 * NOTA: compara en texto plano porque no hay hashing en esta app.
 */
export const loginWithUsernamePassword = async (identifier: string, password: string): Promise<{ ok: boolean; user?: UserRecord; error?: string }> => {
  try {
    const coll = collection(db, 'users');

    // Try different common field names in case the DB uses 'user', 'username' or 'email'
    const queriesToTry = [
      { name: 'username', q: query(coll, where('username', '==', identifier)) },
      { name: 'user', q: query(coll, where('user', '==', identifier)) },
      { name: 'email', q: query(coll, where('email', '==', identifier)) },
    ];

    let snap: any = null;
  const tried: { field: string; count: number }[] = [];
    for (const item of queriesToTry) {
      const res = await getDocs(item.q);
      tried.push({ field: item.name, count: res.size });
      if (!res.empty) {
        snap = res;
        break;
      }
    }

    if (!snap || snap.empty) {
      console.log('[login] queries tried:', tried);
      return { ok: false, error: `Usuario no encontrado. Se intentaron campos: ${tried.map(t=>t.field).join(', ')}. Revise mayúsculas/minúsculas y reglas de Firestore.` };
    }

    for (const d of snap.docs) {
      const data = d.data() as Record<string, any>;
      // password field could be named 'password' — adjust if you used another name
      if (data.password === password) {
        // normalize role field: prefer 'role', fallback to 'rol' or other variants
        const role = (data.role ?? data.rol ?? data.Rol ?? data.Role) as string | undefined;
        const userRec: UserRecord = { id: d.id, ...data, role };
        return { ok: true, user: userRec };
      }
    }

    return { ok: false, error: 'Credenciales incorrectas' };
  } catch (err: any) {
    return { ok: false, error: err?.message ?? String(err) };
  }
};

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
