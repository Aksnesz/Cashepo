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
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useResponsive } from '../hooks/useResponsive';

//la funcion se llama igual a la de ingresos pq nomas la copie jeje
export default function TabEgresosScreen() {
  const [monto, setMonto] = useState("");
  const [categoria, setCategoria] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categorias, setCategorias] = useState<string[]>([]);
  const [nuevaCategoria, setNuevaCategoria] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const { isSmallScreen } = useResponsive();

// tenemos 2 colecciones una para egresos y otra para categorias, porque el usuario puede crear varias categorias
  const egresosRef = collection(db, "egresos");
  const categoriasRef = collection(db, "categorias");

// se usa el useEffect para que cuando se monte el componente haga una suscripcion a la coleccion categorias
// y cada vez que haya un cambio en la coleccion categorias se actualice el estado de categorias
    //El una suscripcion es para escuchar los cambios en tiempo real cuando el componente este en la pantalla
    //Y se actualice la lista de categorias automaticamente
    //El unsubscribe es para limpiar la suscripcion cuando el componente se desmonte
    //y asi evitar fugas de memoria, las fugas de memoria son cuando se siguen consumiendo recursos
    //aunque el componente ya no este en la pantalla
    //y eso puede hacer que la app se ponga lenta o se caiga.
    //El onSnapshot es una funcion de firebase que recibe la referencia de la coleccion
    //la funcion onSnapshot es una funcion que se usa para escuchar los cambios en tiempo real
    //en una coleccion o documento de firestore
    //recibe dos parametros, la referencia de la coleccion o documento
    //y una funcion que se ejecuta cada vez que hay un cambio en la coleccion
    //y recibe un snapshot que es un objeto que contiene los documentos de la coleccion que loco no
    //El snapshot tiene una propiedad docs que es un array de documentos
  useEffect(() => {
    const unsubscribe = onSnapshot(categoriasRef, (snapshot) => {
      const lista = snapshot.docs
        .map((doc) => doc.data().nombre) // accedemos al campo nombre del documento
        .filter((n) => n); // filtra vacíos
      setCategorias(lista); //y despues tenemos la lista esta que se vuelve el estado categorias
    });

    return () => unsubscribe();
  }, [categoriasRef]);

  //Agregar nueva categoría
  //!nuevaCategoria.trim() esto es para validar que la categoría no esté vacía y el trim es para quitar los espacios en blanco al inicio y al final
  //si la categoria esta vacia muestra una alerta
  //si no esta vacia hace un addDoc que es para agregar un documento a la coleccion categorias
  //despues de agregar el documento limpia el campo y muestra una alerta que dice que se agrego correctamente
  //si hay un error muestra una alerta con el error
  const agregarCategoria = async () => {
    if (!nuevaCategoria.trim()) return Alert.alert("Error", "Escribe un nombre válido"); 
    try {
      await addDoc(categoriasRef, {
        nombre: nuevaCategoria.trim(), // esto se pone para que no haya espacios en blanco al inicio y al final
        tipo: "egreso",
      });
      setNuevaCategoria("");
      Alert.alert("Éxito", "Categoría agregada correctamente");
    } catch (error) {
      Alert.alert("Error", String(error));
    }
  };

  //Borrar categoría
  //La funcion borrarCategoria recibe el nombre de la categoria que se quiere borrar
  //hace una consulta a la coleccion categorias para buscar el documento que tenga el mismo nombre y tipo egreso
  //la constante snap es el resultado de la consulta
  //si no hay ningun documento que coincida muestra una alerta que dice que no se encontro la categoria para borrar
  //si hay documentos que coincidan hace un deleteDoc para cada documento que coincida
  //despues de borrar muestra una alerta que dice que se borro correctamente
  //si hay un error muestra una alerta con el error
  const borrarCategoria = async (nombre: string) => {
    // Confirmación antes de borrar. onPress no debe ser async directamente.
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

    Alert.alert(
      'Confirmar',
      `¿Borrar la categoría "${nombre}"? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Borrar', style: 'destructive', onPress: () => { void doDelete(); } }
      ]
    );
  };

  //Agregar nuevo egreso
  const agregarEgreso = async () => {
    if (!monto || !categoria) return Alert.alert("Error", "Completa monto y categoría");
    
    try {
      // Obtener el usuario actual desde AsyncStorage
      const currentUser = await getCurrentUser();
      let username = 'Anónimo';
      let userId = 'anonymous';
      
      if (currentUser) {
        // Priorizar diferentes campos de nombre
        username = currentUser.username || currentUser.user || currentUser.email || `Usuario_${currentUser.id}`;
        userId = currentUser.id;
        console.debug('Usuario logueado:', { id: userId, username });
      } else {
        console.warn('No hay usuario logueado, guardando como anónimo');
      }

      await addDoc(egresosRef, {
        fecha: new Date(),
        monto: parseFloat(monto),
        categoria,
        descripcion,
        username,
        userId, // ID del usuario para futuras consultas
        createdBy: userId, // Campo adicional para identificar quién creó el registro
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

  const styles = getStyles(isSmallScreen);

  const categoriasItems = categorias.map(cat => ({ label: cat, value: cat }));

  return (
    <View style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Registrar nuevo egreso
      </ThemedText>

      {/* Monto */}
      <ThemedTextInput
        placeholder="Monto del egreso"
        keyboardType="numeric"
        value={monto}
        onChangeText={setMonto}
        style={styles.input}
      />

      <ThemedText style={styles.label}>Categoría del egreso</ThemedText>
      <ThemedPicker
        items={categoriasItems}
        selectedValue={categoria}
        onValueChange={(itemValue) => setCategoria(itemValue)}
        placeholder="Selecciona una categoría"
      />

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
                  <Pressable onPress={() => borrarCategoria(item)} style={styles.deleteButton}>
                    <Text style={styles.deleteButtonText}>Borrar</Text>
                  </Pressable>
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

      {/* Descripción */}
      <ThemedTextInput
        placeholder="Descripción (opcional)"
        value={descripcion}
        onChangeText={setDescripcion}
        style={[styles.input, {marginTop: 15}] }
      />

      {/* Botón guardar */}
      <TouchableOpacity style={styles.button} onPress={agregarEgreso}>
        <ThemedText style={styles.buttonText}>Guardar egreso</ThemedText>
      </TouchableOpacity>
    </View>
  );
}

const getStyles = (isSmallScreen: boolean) => StyleSheet.create({
  container: {
    padding: 20,
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  title: {
    fontSize: isSmallScreen ? 20 : 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 15,
    padding: isSmallScreen ? 12 : 15,
    fontSize: isSmallScreen ? 14 : 16,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 25,
  },
  label: {
    marginBottom: 10,
    fontSize: isSmallScreen ? 14 : 16,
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
