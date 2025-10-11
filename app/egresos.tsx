import { ThemedText } from '@/components/themed-text';
import { ThemedTextInput } from '@/components/ui/themed-text-input';
import { ThemedPicker } from '@/components/ui/ThemedPicker';
import { db } from "@/firebase/firebaseConfig";
import { getCurrentUser } from "@/firebase/userStorage";
import {
  addDoc,
  collection,
  deleteDoc,
  getDocs,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Alert, FlatList, Modal, Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useResponsive } from '../hooks/useResponsive';

export default function TabEgresosScreen({ canEditCategories = false }: { canEditCategories?: boolean }) {
  const [monto, setMonto] = useState("");
  const [categoria, setCategoria] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categorias, setCategorias] = useState<string[]>([]);
  const [nuevaCategoria, setNuevaCategoria] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const { isMobile } = useResponsive();

  const egresosRef = collection(db, "egresos");
  const categoriasRef = collection(db, "categorias");

  useEffect(() => {
    const unsubscribe = onSnapshot(categoriasRef, (snapshot) => {
      const lista = snapshot.docs
        .map((doc) => doc.data().nombre)
        .filter((n) => n);
      setCategorias(lista);
    });

    return () => unsubscribe();
  }, [categoriasRef]);

const handleMontoChange = (text: string) => {
    // Solo permitir números y un punto decimal
    const filteredText = text.replace(/[^0-9.]/g, '');
    
    // Contar puntos decimales
    const puntos = filteredText.split('.').length - 1;
    
    // Si hay más de un punto, no actualizar el estado
    if (puntos <= 1) {
      setMonto(filteredText);
    }
  };


  const agregarCategoria = async () => {
    if (!nuevaCategoria.trim()) return Alert.alert("Error", "Escribe un nombre válido"); 
    try {
      await addDoc(categoriasRef, {
        nombre: nuevaCategoria.trim(),
        tipo: "egreso",
      });
      setNuevaCategoria("");
      Alert.alert("Éxito", "Categoría agregada correctamente");
    } catch (error) {
      Alert.alert("Error", String(error));
    }
  };

  const borrarCategoria = async (nombre: string) => {
    const doDelete = async () => {
      try {
        const q = query(categoriasRef, where('nombre', '==', nombre), where('tipo', '==', 'egreso'));
        const snap = await getDocs(q);
        if (snap.empty) {
          Alert.alert('Error', 'No se encontró la categoría para borrar');
          return;
        }
        const deletes = snap.docs.map(d => deleteDoc(d.ref));
        await Promise.all(deletes);
        Alert.alert('Éxito', 'Categoría(s) borrada(s)');
      } catch (err) {
        Alert.alert('Error', String(err));
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`¿Borrar la categoría "${nombre}"? Esta acción no se puede deshacer.`)) {
        void doDelete();
      }
    } else {
      Alert.alert(
        'Confirmar',
        `¿Borrar la categoría "${nombre}"? Esta acción no se puede deshacer.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Borrar', style: 'destructive', onPress: () => { void doDelete(); } }
        ]
      );
    }
  };

  const agregarEgreso = async () => {
    if (!monto || !categoria) return Alert.alert("Error", "Completa monto y categoría");
    
    const montoNumber = parseFloat(monto);
    if (isNaN(montoNumber) || montoNumber < 1) {
      return Alert.alert("Error", "Monto inválido. Debe ser igual o mayor a 1");
    }

    try {
      const currentUser = await getCurrentUser();
      let username = 'Anónimo';
      let userId = 'anonymous';
      
      if (currentUser) {
        username = currentUser.username || currentUser.user || currentUser.email || `Usuario_${currentUser.id}`;
        userId = currentUser.id;
      }

      await addDoc(egresosRef, {
        fecha: new Date(),
        monto: parseFloat(monto),
        categoria,
        descripcion,
        username,
        userId,
        createdBy: userId,
      });
      
      setMonto("");
      setCategoria("");
      setDescripcion("");
      Alert.alert("Éxito", "Egreso guardado correctamente");
    } catch (error) {
      console.error("Error guardando egreso:", error);
      Alert.alert("Error", String(error));
    }
  };

  const styles = getStyles(isMobile);

  const categoriasItems = categorias.map(cat => ({ label: cat, value: cat }));

  return (
    <View style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Registrar Nuevo Egreso
      </ThemedText>

<ThemedTextInput
        placeholder="Monto total"
        keyboardType="numeric"
        value={monto}
        onChangeText={handleMontoChange}
        style={styles.input}
        maxLength={7}
      />

      <ThemedText style={styles.label}>Categoría del egreso</ThemedText>
      <ThemedPicker
        items={categoriasItems}
        selectedValue={categoria}
        onValueChange={(itemValue) => setCategoria(itemValue)}
        placeholder="Selecciona una categoría"
      />

      {canEditCategories && (
        <>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => setModalVisible(true)}>
            <ThemedText style={styles.secondaryButtonText}>Edición de categorías</ThemedText>
          </TouchableOpacity>

          <Modal
            visible={modalVisible}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <ThemedText type="title" style={{ marginBottom: 10 }}>Edición de categorías</ThemedText>

                <ThemedText style={styles.label}>Agregar nueva categoría</ThemedText>
                <ThemedTextInput
                  placeholder="Ej: Mantenimiento, Gasolina, etc."
                  value={nuevaCategoria}
                  onChangeText={setNuevaCategoria}
                  style={styles.input}
                />
                <TouchableOpacity style={styles.button} onPress={agregarCategoria}>
                  <ThemedText style={styles.buttonText}>Agregar categoría</ThemedText>
                </TouchableOpacity>

                <ThemedText style={[styles.label, { marginTop: 15 }]}>Categorías existentes</ThemedText>
                <FlatList
                  data={categorias}
                  keyExtractor={(item) => item}
                  renderItem={({ item }) => (
                    <View style={styles.categoryRow}>
                      <Text style={styles.categoryText}>{item}</Text>
                      <TouchableOpacity onPress={() => borrarCategoria(item)} style={styles.deleteButton}>
                        <Text style={styles.deleteButtonText}>Borrar</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  style={{ maxHeight: 200 }}
                />

                <TouchableOpacity style={[styles.secondaryButton, { marginTop: 15 }]} onPress={() => setModalVisible(false)}>
                  <ThemedText style={styles.secondaryButtonText}>Cerrar</ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </>
      )}

      <ThemedTextInput
        placeholder="Descripción (opcional)"
        value={descripcion}
        onChangeText={setDescripcion}
        style={[styles.input, {marginTop: 15}] }
      />

      <TouchableOpacity style={styles.button} onPress={agregarEgreso}>
        <ThemedText style={styles.buttonText}>Guardar egreso</ThemedText>
      </TouchableOpacity>
    </View>
  );
}

const getStyles = (isMobile: boolean) => StyleSheet.create({
  container: {
    padding: 20,
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  title: {
    fontSize: isMobile ? 20 : 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 15,
    padding: isMobile ? 12 : 15,
    fontSize: isMobile ? 14 : 16,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 25,
  },
  label: {
    marginBottom: 10,
    fontSize: isMobile ? 14 : 16,
    color: '#333',
  },
  button: {
    backgroundColor: '#7ed957',
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  secondaryButton: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
  },
  secondaryButtonText: {
    color: '#333',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    width: '100%',
    maxWidth: 500,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoryText: {
    fontSize: 16,
  },
  deleteButton: {
    backgroundColor: '#ff6b6b',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 14,
  },
});
