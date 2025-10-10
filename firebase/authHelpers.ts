import { getAuth, signOut } from 'firebase/auth';
import { clearCurrentUser } from './userStorage';

export async function signOutUser(): Promise<{ ok: boolean; error?: string }> {
  try {
    const auth = getAuth();
    await signOut(auth);
    // Limpiar también el usuario de AsyncStorage
    await clearCurrentUser();
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message ?? String(err) };
  }
}

export default signOutUser;
