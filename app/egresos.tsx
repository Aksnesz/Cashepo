import { ThemedTextInput } from '@/components/ui/themed-text-input';
import { db } from "@/firebase/firebaseConfig";
import {
    addDoc,
    collection,
    onSnapshot,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Alert, TouchableOpacity, View, StyleSheet } from "react-native";
import { useResponsive } from '../hooks/useResponsive';
import { ThemedText } from '@/components/themed-text';
import ThemedPicker from '@/components/ui/ThemedPicker';

//la funcion se llama igual a la de ingresos pq nomas la copie jeje
export default function TabEgresosScreen() {
  const [monto, setMonto] = useState("");
  const [categoria, setCategoria] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categorias, setCategorias] = useState<string[]>([]);
  const [nuevaCategoria, setNuevaCategoria] = useState("");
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
  }, []); // No dependencies needed here as categoriasRef is stable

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

  //Agregar nuevo egreso
  const agregarEgreso = async () => {
    if (!monto || !categoria) return Alert.alert("Error", "Completa monto y categoría");
    try {
      await addDoc(egresosRef, {
        fecha: new Date(),
        monto: parseFloat(monto),
        categoria,
        descripcion,
        uid: "HolaJoseYosoylaprueba1234"
      });
      setMonto("");
      setCategoria("");
      setDescripcion("");
      alert("Egreso guardado correctamente");
      Alert.alert("Éxito", "Egreso guardado correctamente");
    } catch (error) {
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

      {/* Categoría */}
      <ThemedText style={styles.label}>Categoría del egreso</ThemedText>
      <ThemedPicker
        items={categoriasItems}
        selectedValue={categoria}
        onValueChange={(itemValue) => setCategoria(itemValue)}
        placeholder="Selecciona una categoría"
      />

      {/* Agregar nueva categoría */}
      <ThemedText style={styles.label}>Agregar nueva categoría</ThemedText>
      <ThemedTextInput
        placeholder="Ej: Mantenimiento, Gasolina, etc."
        value={nuevaCategoria}
        onChangeText={setNuevaCategoria}
        style={styles.input}
      />
      <TouchableOpacity style={styles.secondaryButton} onPress={agregarCategoria}>
        <ThemedText style={styles.secondaryButtonText}>Agregar categoría</ThemedText>
      </TouchableOpacity>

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
});
