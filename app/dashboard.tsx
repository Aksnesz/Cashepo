import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { signOutUser } from '../firebase/authHelpers';
import EgresosScreen from './egresos';
import IngresosScreen from './ingresos';
import ReporteScreen from './reportes';

const ReportesPlaceholder = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text>Proximamente...</Text>
  </View>
);

export default function Dashboard() {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [selectedComponent, setSelectedComponent] = useState<React.ComponentType | null>(null);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserName(user.displayName || user.email || 'Usuario');
      }
    });

    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    const res = await signOutUser();
    if (!res.ok) {
      Alert.alert('Error', res.error || 'No se pudo cerrar sesión');
      return;
    }
    router.replace('/');
  };

  const renderContent = () => {
    if (selectedComponent) {
      const Component = selectedComponent;
      return <Component />;
    }
    return <Text style={styles.contentText}>Seleccione una opción del menú</Text>;
  };

  return (
    <View style={styles.container}>
      <View style={styles.sideMenu}>
        <View style={styles.userInfoContainer}>
          <Ionicons name="person-circle-outline" size={40} color="#fff" />
          {userName ? <Text style={styles.userName}>{userName}</Text> : null}
        </View>
        <TouchableOpacity style={styles.menuItem} onPress={() => setSelectedComponent(() => IngresosScreen)}>
          <Ionicons name="arrow-down-circle-outline" size={24} color="#fff" />
          <Text style={styles.menuItemText}>Registrar ingreso</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => setSelectedComponent(() => EgresosScreen)}>
          <Ionicons name="arrow-up-circle-outline" size={24} color="#fff" />
          <Text style={styles.menuItemText}>Registrar egreso</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => setSelectedComponent(() => ReporteScreen)}>
          <Ionicons name="document-text-outline" size={24} color="#fff" />
          <Text style={styles.menuItemText}>Reportes</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
        <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={24} color="#fff" />
          <Text style={styles.logoutButtonText}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.contentArea}>
        {renderContent()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#fff',
  },
  sideMenu: {
    width: 250,
    backgroundColor: '#1976D2',
    padding: 20,
    paddingTop: 50,
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  userName: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'OpenSans_600SemiBold',
    marginLeft: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  menuItemText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'OpenSans_400Regular',
    marginLeft: 15,
  },
  contentArea: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentText: {
    fontSize: 18,
    color: '#888',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'OpenSans_400Regular',
    marginLeft: 15,
  },
});
