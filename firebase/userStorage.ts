// firebase/userStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export type CurrentUser = {
  id: string;
  username?: string;
  user?: string;
  email?: string;
  role?: string;
  [key: string]: any;
};

const USER_STORAGE_KEY = '@current_user';

/**
 * Guarda la información del usuario logueado en AsyncStorage
 */
export const saveCurrentUser = async (user: CurrentUser): Promise<void> => {
  try {
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch (error) {
    console.error('Error guardando usuario en AsyncStorage:', error);
  }
};

/**
 * Obtiene la información del usuario logueado desde AsyncStorage
 */
export const getCurrentUser = async (): Promise<CurrentUser | null> => {
  try {
    const userJson = await AsyncStorage.getItem(USER_STORAGE_KEY);
    if (userJson) {
      return JSON.parse(userJson) as CurrentUser;
    }
    return null;
  } catch (error) {
    console.error('Error obteniendo usuario de AsyncStorage:', error);
    return null;
  }
};

/**
 * Elimina la información del usuario logueado de AsyncStorage
 */
export const clearCurrentUser = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
  } catch (error) {
    console.error('Error eliminando usuario de AsyncStorage:', error);
  }
};

/**
 * Obtiene el nombre de usuario para mostrar
 */
export const getCurrentUsername = async (): Promise<string> => {
  const user = await getCurrentUser();
  if (!user) return 'Anónimo';
  
  // Priorizar diferentes campos de nombre
  return user.username || user.user || user.email || `Usuario_${user.id}`;
};