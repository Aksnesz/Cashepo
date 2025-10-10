import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { signOutUser } from '../firebase/authHelpers';

export default function Dashboard() {
  const router = useRouter();
  const handleSignOut = async () => {
    const res = await signOutUser();
    if (!res.ok) {
      Alert.alert('Error', res.error || 'No se pudo cerrar sesión');
      return;
    }
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft} />
        <Text style={styles.title}>Dashboard</Text>
        <View style={styles.headerRight}>
          {Platform.OS !== 'web' ? (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => router.push('/usuarios')}
              accessibilityLabel="nuevo lacayo"
            >
              <Ionicons name="person-add" size={20} color="#fff" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => router.push('/usuarios')}
            >
              <Text style={styles.headerButtonText}>nuevo lacayo</Text>
            </TouchableOpacity>
          )}

          {Platform.OS !== 'web' ? (
            <TouchableOpacity
              style={[styles.iconButton, styles.logoutIconButton]}
              onPress={handleSignOut}
              accessibilityLabel="Cerrar sesión"
            >
              <Ionicons name="log-out-outline" size={20} color="#fff" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.headerLogoutButton} onPress={handleSignOut}>
              <Text style={styles.headerButtonText}>Cerrar sesión</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={[styles.button, styles.ingreso]}
          onPress={() => router.push('/ingresos')}
        >
          <Text style={styles.buttonText}>Registrar ingreso</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.egreso]}
          onPress={() => router.push('/egresos')}
        >
          <Text style={styles.buttonText}>Registrar egreso</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.reporte]}
          onPress={() => {}}
        >
          <Text style={styles.buttonText}>Reportes</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontFamily: 'Lato_700Bold',
    textAlign: 'center',
    marginBottom: 0,
  },
  buttonsContainer: {
    gap: 16,
  },
  button: {
    paddingVertical: 24,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ingreso: {
    backgroundColor: '#4CAF50',
  },
  egreso: {
    backgroundColor: '#F44336',
  },
  reporte: {
    backgroundColor: '#1976D2',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontFamily: 'OpenSans_600SemiBold',
  },
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerLeft: { width: 80 },
  headerRight: { flexDirection: 'row', gap: 8 },
  headerButton: {
    backgroundColor: '#1976D2',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  headerLogoutButton: {
    backgroundColor: '#D32F2F',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  headerButtonText: {
    color: '#fff',
    fontFamily: 'OpenSans_600SemiBold',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1976D2',
  },
  logoutIconButton: {
    backgroundColor: '#D32F2F',
  },
});
