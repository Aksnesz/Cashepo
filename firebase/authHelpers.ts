import { getAuth, signOut } from 'firebase/auth';

export async function signOutUser(): Promise<{ ok: boolean; error?: string }> {
  try {
    const auth = getAuth();
    await signOut(auth);
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message ?? String(err) };
  }
}

export default signOutUser;
