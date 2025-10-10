import { ThemedTextInput } from '@/components/ui/themed-text-input';
import { addUser, deleteDocument, getUsers, updateDocument } from '@/firebase/db';
import React, { useEffect, useState } from 'react';
import { Alert, Button, FlatList, Text, TouchableOpacity, View, StyleSheet } from 'react-native';

export default function UsuariosScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  // Leer usuarios al iniciar
  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    const lista = await getUsers();
    setUsuarios(lista);
  };

  // Crear nuevo usuario lacayo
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
      setUsername('');
      setPassword('');
      cargarUsuarios();
      Alert.alert('Éxito', 'Lacayo creado correctamente');
    } catch (error) {
      Alert.alert('Error', String(error));
    }
  };

  // Actualizar usuario
  const actualizarUsuario = async () => {
    if (!editingUserId) return;
    if (!username || !password) {
      Alert.alert('Error', 'Completa usuario y contraseña');
      return;
    }
    try {
      await updateDocument('users', editingUserId, { username, password });
      setEditingUserId(null);
      setUsername('');
      setPassword('');
      cargarUsuarios();
      Alert.alert('Éxito', 'Lacayo actualizado correctamente');
    } catch (error) {
      Alert.alert('Error', String(error));
    }
  };

  // Eliminar usuario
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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Administrar Lacayos</Text>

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

      <Button
        title={editingUserId ? 'Actualizar usuario' : 'Crear usuario'}
        onPress={editingUserId ? actualizarUsuario : crearUsuario}
      />

      <Text style={styles.subtitle}>Lista de lacayos</Text>
      <FlatList
        data={usuarios.filter(u => (u.role || u.rol) === 'lacayo')}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.userRow}>
            <Text style={styles.username}>{item.username}</Text>
            <View style={styles.actions}>
              <TouchableOpacity onPress={() => iniciarEdicion(item)} style={styles.editButton}>
                <Text style={styles.buttonText}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => eliminarUsuario(item.id)} style={styles.deleteButton}>
                <Text style={styles.buttonText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 16, color: '#1976D2' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginBottom: 10 },
  subtitle: { fontSize: 18, marginTop: 20, marginBottom: 8 },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  username: { fontSize: 16 },
  actions: { flexDirection: 'row', gap: 8 },
  editButton: { backgroundColor: '#1976D2', padding: 6, borderRadius: 6 },
  deleteButton: { backgroundColor: '#D32F2F', padding: 6, borderRadius: 6 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
