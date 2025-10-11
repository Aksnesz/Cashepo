import { ThemedText } from '@/components/themed-text';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { signOutUser } from '../firebase/authHelpers';
import { getCurrentUsername } from '../firebase/userStorage';
import { useResponsive } from '../hooks/useResponsive';
import EgresosScreen from './egresos';
import IngresosScreen from './ingresos';
import ReporteScreen from './reportes';
import UsuariosScreen from './usuarios';

const MenuContent = ({ onSignOut, onMenuItemPress, userName }: { onSignOut: () => void, onMenuItemPress: (component: React.ComponentType) => void, userName: string }) => (
  <>
    <View style={styles.userInfoContainer}>
      <Ionicons name="person-circle-outline" size={40} color="#fff" />
      {userName ? <ThemedText type="defaultSemiBold" style={styles.userName}>{userName}</ThemedText> : null}
    </View>
    <TouchableOpacity style={styles.menuItem} onPress={() => onMenuItemPress(IngresosScreen)}>
      <Ionicons name="arrow-down-circle-outline" size={24} color="#fff" />
      <ThemedText style={styles.menuItemText}>Registrar ingreso</ThemedText>
    </TouchableOpacity>
    <TouchableOpacity style={styles.menuItem} onPress={() => onMenuItemPress(EgresosScreen)}>
      <Ionicons name="arrow-up-circle-outline" size={24} color="#fff" />
      <ThemedText style={styles.menuItemText}>Registrar egreso</ThemedText>
    </TouchableOpacity>
    <TouchableOpacity style={styles.menuItem} onPress={() => onMenuItemPress(ReporteScreen)}>
      <Ionicons name="document-text-outline" size={24} color="#fff" />
      <ThemedText style={styles.menuItemText}>Reportes</ThemedText>
    </TouchableOpacity>
    <TouchableOpacity style={styles.menuItem} onPress={() => onMenuItemPress(UsuariosScreen)}>
      <Ionicons name="person-add-outline" size={24} color="#fff" />
      <ThemedText style={styles.menuItemText}>Administrar Lacayos</ThemedText>
    </TouchableOpacity>
    <View style={{ flex: 1 }} />
    <TouchableOpacity style={styles.logoutButton} onPress={onSignOut}>
      <Ionicons name="log-out-outline" size={24} color="#fff" />
      <ThemedText style={styles.logoutButtonText}>Cerrar sesión</ThemedText>
    </TouchableOpacity>
  </>
);

export default function DashboardAdmin() {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [selectedComponent, setSelectedComponent] = useState<React.ComponentType | null>(() => IngresosScreen);
  const { isMobile } = useResponsive();
  const [isMenuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const loadUsername = async () => {
      try {
        const username = await getCurrentUsername();
        setUserName(username);
      } catch (error) {
        console.error('Error cargando usuario:', error);
        setUserName('Usuario');
      }
    };
    loadUsername();
  }, []);

  const handleSignOut = async () => {
    const res = await signOutUser();
    if (!res.ok) {
      Alert.alert('Error', res.error || 'No se pudo cerrar sesión');
      return;
    }
    router.replace('/');
  };

  const handleMenuItemPress = (Component: React.ComponentType) => {
    setSelectedComponent(() => Component);
    if (isMobile) {
      setMenuOpen(false);
    }
  };

  const renderContent = () => {
    if (selectedComponent) {
      const Component = selectedComponent;
      if (Component === EgresosScreen) {
        return <EgresosScreen canEditCategories={true} />;
      }
      return <Component />;
    }
    return <ThemedText style={styles.contentText}>Seleccione una opción del menú</ThemedText>;
  };

  return (
    <View style={styles.container}>
      {isMobile ? (
        <Modal
          transparent={true}
          visible={isMenuOpen}
          onRequestClose={() => setMenuOpen(false)}
          animationType="slide"
        >
          <Pressable style={styles.modalOverlay} onPress={() => setMenuOpen(false)}>
            <View style={styles.mobileSideMenu}>
              <MenuContent onSignOut={handleSignOut} onMenuItemPress={handleMenuItemPress} userName={userName} />
            </View>
          </Pressable>
        </Modal>
      ) : (
        <View style={styles.sideMenu}>
          <MenuContent onSignOut={handleSignOut} onMenuItemPress={handleMenuItemPress} userName={userName} />
        </View>
      )}

      <View style={styles.mainContent}>
        {isMobile && (
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setMenuOpen(true)}>
              <Ionicons name="menu" size={32} color="#000" />
            </TouchableOpacity>
          </View>
        )}
        <View style={styles.contentArea}>
          {renderContent()}
        </View>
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
  sideMenu: { // For desktop
    width: 250,
    backgroundColor: '#58993A', // Admin color
    padding: 20,
    paddingTop: 50,
  },
  mobileSideMenu: { // For mobile modal
    width: 250,
    height: '100%',
    backgroundColor: '#58993A', // Admin color
    padding: 20,
    paddingTop: 50,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  mainContent: {
    flex: 1,
  },
  header: {
    padding: 10,
    paddingTop: 50,
    backgroundColor: '#f8f8f8',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  contentArea: {
    flex: 1,
  },
  contentText: {
    fontSize: 18,
    color: '#888',
    textAlign: 'center',
    marginTop: 20,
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