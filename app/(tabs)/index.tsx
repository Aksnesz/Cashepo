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
  const { isMobile, isDesktop } = useResponsive();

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

      if (user) {
        await saveCurrentUser(user);
      }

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

  const styles = getStyles(isMobile, isDesktop);

  return (
    <View style={styles.page}>
      <View style={styles.container}>
        <View style={styles.formContainer}>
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
              placeholder="nombre de usuario"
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
              placeholder="contraseña"
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {loading ? (
            <ActivityIndicator style={{ marginTop: 20 }} />
          ) : (
            <TouchableOpacity style={styles.loginButton} onPress={onLogin} activeOpacity={0.9}>
              <Text style={styles.loginButtonText}>Entrar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const getStyles = (isMobile: boolean, isDesktop: boolean) => StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center', // Center the form on desktop
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    padding: 20,
  },
  formContainer: {
    width: '100%',
    maxWidth: isDesktop ? 400 : undefined, // Max width for the form on desktop
    alignSelf: 'center',
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    width: isMobile ? 220 : 300,
    height: isMobile ? 80 : 120,
  },
  fieldLabel: {
    alignSelf: 'flex-start',
    marginBottom: 8,
    marginLeft: '10%',
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 16,
  },
  iconInInput: {
    position: 'absolute',
    left: '10%',
    marginLeft: 15,
    zIndex: 2,
    color: '#666',
  },
  shortInput: {
    width: '80%',
    alignSelf: 'center',
    paddingLeft: 45,
    borderRadius: 25,
    backgroundColor: '#F5F5F5',
    borderWidth: 0,
  },
  error: {
    color: 'red',
    marginBottom: 12,
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: '#7ed956',
    borderRadius: 28,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
    width: '80%',
    alignSelf: 'center',
    shadowColor: '#7ed956',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});