import { ThemedText } from '@/components/themed-text';
import { ThemedTextInput } from '@/components/ui/themed-text-input';
import { addUser, deleteDocument, getUsers, updateDocument } from '@/firebase/db';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const USER_THRESHOLD = 5; // Threshold to switch between ScrollView and FlatList

export default function UsuariosScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    const lista = await getUsers();
    setUsuarios(lista.filter(u => (u.role || u.rol) === 'lacayo'));
  };

  const handleAction = async () => {
    if (editingUserId) {
      await actualizarUsuario();
    } else {
      await crearUsuario();
    }
  };

  const crearUsuario = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Completa usuario y contraseña');
      return;
    }
    try {
      await addUser({
        username: username.trim(),
        password,
        role: 'lacayo',
        fechaCreacion: new Date(),
      });
      resetForm();
      cargarUsuarios();
      Alert.alert('Éxito', 'Lacayo creado correctamente');
    } catch (error) {
      Alert.alert('Error', String(error));
    }
  };

  const actualizarUsuario = async () => {
    if (!editingUserId) return;
    if (!username || !password) {
      Alert.alert('Error', 'Completa usuario y contraseña');
      return;
    }
    try {
      await updateDocument('users', editingUserId, { username, password });
      resetForm();
      cargarUsuarios();
      Alert.alert('Éxito', 'Lacayo actualizado correctamente');
    } catch (error) {
      Alert.alert('Error', String(error));
    }
  };

  const eliminarUsuario = async (id: string) => {
    Alert.alert('Confirmar', '¿Eliminar este lacayo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDocument('users', id);
            cargarUsuarios();
            Alert.alert('Eliminado', 'Lacayo eliminado correctamente');
          } catch (error) {
            Alert.alert('Error', String(error));
          }
        },
      },
    ]);
  };

  const iniciarEdicion = (item: any) => {
    setEditingUserId(item.id);
    setUsername(item.username || '');
    setPassword(item.password || '');
  };

  const resetForm = () => {
    setEditingUserId(null);
    setUsername('');
    setPassword('');
  };

  const renderUserRow = (item: any) => (
    <View style={styles.userRow} key={item.id}>
      <View>
        <ThemedText style={styles.username}>{item.username}</ThemedText>
        <ThemedText style={styles.roleText}>Rol: {item.role || item.rol}</ThemedText>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => iniciarEdicion(item)} style={styles.iconButton}>
          <Ionicons name="pencil" size={20} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => eliminarUsuario(item.id)} style={[styles.iconButton, styles.deleteButton]}>
          <Ionicons name="trash" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderForm = () => (
    <>
      <ThemedText style={styles.title}>Administrar Lacayos</ThemedText>
      <View style={styles.inputContainer}>
        <ThemedTextInput
          placeholder="Nombre de usuario"
          value={username}
          onChangeText={setUsername}
          style={styles.input}
        />
        <ThemedTextInput
          placeholder="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
        />
      </View>
      <TouchableOpacity style={styles.button} onPress={handleAction}>
        <ThemedText style={styles.buttonText}>
          {editingUserId ? 'Actualizar Lacayo' : 'Crear Lacayo'}
        </ThemedText>
      </TouchableOpacity>
      {editingUserId && (
        <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={resetForm}>
          <ThemedText style={styles.buttonText}>Cancelar Edición</ThemedText>
        </TouchableOpacity>
      )}
      <ThemedText style={styles.subtitle}>Lista de Lacayos</ThemedText>
    </>
  );

  return (
    <View style={styles.container}>
      {usuarios.length < USER_THRESHOLD ? (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}>
          {renderForm()}
          {usuarios.map(renderUserRow)}
        </ScrollView>
      ) : (
        <FlatList
          data={usuarios}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => renderUserRow(item)}
          ListHeaderComponent={renderForm}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
    paddingTop: 20,
  },
  inputContainer: {
    marginBottom: 15,
  },
  input: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#7ed957',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  cancelButton: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  subtitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  username: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  roleText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  iconButton: {
    backgroundColor: '#7ed957',
    padding: 8,
    borderRadius: 20,
  },
  deleteButton: {
    backgroundColor: '#D32F2F',
  },
});