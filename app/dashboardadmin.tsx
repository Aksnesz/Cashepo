import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, TouchableOpacity, View, Modal, Pressable } from 'react-native';
import { signOutUser } from '../firebase/authHelpers';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import IngresosScreen from './ingresos';
import EgresosScreen from './egresos';
import { useResponsive } from '../hooks/useResponsive';
import { ThemedText } from '@/components/themed-text';

const ReportesPlaceholder = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <ThemedText>Proximamente...</ThemedText>
  </View>
);

const NuevoLacayoPlaceholder = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <ThemedText>Proximamente...</ThemedText>
  </View>
);

export default function Dashboard() {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [selectedComponent, setSelectedComponent] = useState<React.ComponentType | null>(null);
  const { width, isSmallScreen } = useResponsive();
  const [isMenuOpen, setMenuOpen] = useState(false);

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
    return <ThemedText style={styles.contentText}>Seleccione una opción del menú</ThemedText>;
  };

  const handleMenuItemPress = (Component: React.ComponentType) => {
    setSelectedComponent(() => Component);
    setMenuOpen(false);
  };

  const styles = getStyles(width, isSmallScreen);

  return (
    <View style={styles.container}>
      <Modal
        transparent={true}
        visible={isMenuOpen}
        onRequestClose={() => setMenuOpen(false)}
        animationType="slide"
      >
        <Pressable style={styles.modalOverlay} onPress={() => setMenuOpen(false)}>
          <View style={styles.sideMenu}>
            <View style={styles.userInfoContainer}>
              <Ionicons name="person-circle-outline" size={40} color="#fff" />
              {userName ? <ThemedText type="defaultSemiBold" style={styles.userName}>{userName}</ThemedText> : null}
            </View>
            <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuItemPress(IngresosScreen)}>
              <Ionicons name="arrow-down-circle-outline" size={24} color="#fff" />
              <ThemedText style={styles.menuItemText}>Registrar ingreso</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuItemPress(EgresosScreen)}>
              <Ionicons name="arrow-up-circle-outline" size={24} color="#fff" />
              <ThemedText style={styles.menuItemText}>Registrar egreso</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuItemPress(ReportesPlaceholder)}>
              <Ionicons name="document-text-outline" size={24} color="#fff" />
              <ThemedText style={styles.menuItemText}>Reportes</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuItemPress(NuevoLacayoPlaceholder)}>
              <Ionicons name="person-add-outline" size={24} color="#fff" />
              <ThemedText style={styles.menuItemText}>Nuevo lacayo</ThemedText>
            </TouchableOpacity>
            <View style={{ flex: 1 }} />
            <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
              <Ionicons name="log-out-outline" size={24} color="#fff" />
              <ThemedText style={styles.logoutButtonText}>Cerrar sesión</ThemedText>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      <View style={styles.header}>
        <TouchableOpacity onPress={() => setMenuOpen(true)}>
          <Ionicons name="menu" size={32} color="#000" />
        </TouchableOpacity>
      </View>

      <View style={styles.contentArea}>
        {renderContent()}
      </View>
    </View>
  );
}

const getStyles = (width: number, isSmallScreen: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sideMenu: {
    width: isSmallScreen ? 200 : 250,
    height: '100%',
    backgroundColor: '#58993A',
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
    marginLeft: 15,
  },
  header: {
    padding: 10,
    backgroundColor: '#f8f8f8',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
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
    marginLeft: 15,
  },
});