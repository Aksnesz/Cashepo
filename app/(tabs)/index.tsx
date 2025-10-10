
import { ThemedTextInput } from '@/components/ui/themed-text-input';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { loginWithUsernamePassword, UserRecord } from '../../firebase/db';
import { saveCurrentUser } from '../../firebase/userStorage';
import { useResponsive } from '../../hooks/useResponsive';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { isSmallScreen } = useResponsive();

  const onLogin = async () => {
    setError(null);
    if (!username || !password) {
      setError('Por favor ingresa usuario y contraseña');
      return;
    }

    setLoading(true);
    try {
      const res = await loginWithUsernamePassword(username.trim(), password);
      if (!res.ok) {
        setError(res.error || 'Error de autenticación');
        setLoading(false);
        return;
      }

      const user: UserRecord | undefined = res.user;
      const role = (user?.role || '').toLowerCase();

      // Guardar el usuario en AsyncStorage
      if (user) {
        await saveCurrentUser(user);
      }

      // Route based on role
      if (role === 'lacayo') {
        router.replace('/dashboard');
      } else if (role === 'patron') {
        router.replace('/dashboardadmin');
      } else {
        setError('Rol de usuario no reconocido');
      }
    } catch (err: any) {
      setError(err?.message ?? 'Error inesperado');
    } finally {
      setLoading(false);
    }
  };

  const styles = getStyles(isSmallScreen);

  return (
    <View style={styles.page}>
      <View style={styles.container}>
      <View style={styles.logoWrap}>
        <Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />
      </View>
      <Text style={styles.fieldLabel}>Usuario</Text>
      <View style={styles.inputRow}>
        <Feather name="user" size={18} color="#000" style={styles.iconInInput} />
        <ThemedTextInput
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          style={styles.shortInput}
          placeholder={undefined}
        />
      </View>

      <Text style={styles.fieldLabel}>Contraseña</Text>
      <View style={styles.inputRow}>
        <Feather name="lock" size={18} color="#000" style={styles.iconInInput} />
        <ThemedTextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.shortInput}
          placeholder={undefined}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

        {loading ? (
          <ActivityIndicator />
        ) : (
          <TouchableOpacity style={styles.loginButton} onPress={onLogin} activeOpacity={0.9}>
            <Text style={styles.loginButtonText}>Entrar</Text>
          </TouchableOpacity>
        )}
    </View>
    </View>
  );
}

const getStyles = (isSmallScreen: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 6,
    marginBottom: 12,
  },
  error: {
    color: 'red',
    marginBottom: 12,
    textAlign: 'center',
  },
  page: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    height: 64,
    backgroundColor: '#f5f6f8',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  logo: {
    width: isSmallScreen ? 280 : 380,
    height: isSmallScreen ? 100 : 140,
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 14,
  },
  form: {
    paddingHorizontal: 20,
    width: '100%',
    maxWidth: 280,
    alignSelf: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    color: '#222',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    // wrapper no tiene borde; el input maneja el borde
    borderRadius: 26,
    marginBottom: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  leftIcon: {
    marginRight: 10,
    fontSize: 20,
    color: '#4CAF50',
  },
  roundedInput: {
    flex: 1,
    paddingVertical: 6,
    fontSize: 14,
    height: 30,
    maxWidth: 200,
  },
  loginButton: {
    backgroundColor: '#7ed956',
    borderRadius: 28,
    paddingVertical: 12,
    alignItems: 'center',
  marginTop: 6,
    width: isSmallScreen ? 120 : 150,
    alignSelf: 'center',
    // shadow
    shadowColor: '#7ed956',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  loginButtonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  fieldLabel: {
    alignSelf: 'center',
    marginBottom: 6,
    color: '#222',
    fontSize: 14,
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    alignSelf: 'center',
  },
  iconInInput: {
    position: 'absolute',
    left: 12,
    zIndex: 2,
    fontSize: 18,
    color: '#000',
  },
  // Estilo para inputs más cortos y centrados
  shortInput: {
    width: isSmallScreen ? 220 : 260,
    alignSelf: 'center',
    marginBottom: 6,
    paddingLeft: 44,
    borderWidth: 1,
    borderColor: '#000',
  },
});
