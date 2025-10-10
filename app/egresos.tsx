import { ThemedTextInput } from '@/components/ui/themed-text-input';
import { db } from "@/firebase/firebaseConfig";
import { Picker } from "@react-native-picker/picker";
import {
    addDoc,
    collection,
    onSnapshot,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Alert, Button, Text, View } from "react-native";

//la funcion se llama igual a la de ingresos pq nomas la copie jeje
export default function TabEgresosScreen() {
  const [monto, setMonto] = useState("");
  const [categoria, setCategoria] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categorias, setCategorias] = useState<string[]>([]);
  const [nuevaCategoria, setNuevaCategoria] = useState("");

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
  }, [categoriasRef]); // categoriasRef está definida en el componente, la incluimos como dependencia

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

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 18, fontFamily: 'Lato_700Bold', marginBottom: 10 }}>
        Registrar nuevo egreso
      </Text>

      {/* Monto */}
      <ThemedTextInput
        placeholder="Monto del egreso"
        keyboardType="numeric"
        value={monto}
        onChangeText={setMonto}
        style={{ borderWidth: 1, marginBottom: 10, padding: 5 }}
      />

      {/* Categoría */}
      <Text style={{ marginBottom: 5 }}>Categoría del egreso</Text>
      <Picker
        selectedValue={categoria}
        onValueChange={(itemValue) => setCategoria(itemValue)}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          marginBottom: 10,
        }}
      >
        <Picker.Item label="Selecciona una categoría" value="" />
        {categorias.map((cat, index) => (
          <Picker.Item key={index} label={cat} value={cat} />
        ))}
      </Picker>

      {/* Agregar nueva categoría */}
      <Text style={{ marginBottom: 5 }}>Agregar nueva categoría</Text>
      <ThemedTextInput
        placeholder="Ej: Mantenimiento, Gasolina, etc."
        value={nuevaCategoria}
        onChangeText={setNuevaCategoria}
        style={{ borderWidth: 1, marginBottom: 10, padding: 5 }}
      />
      <Button title="Agregar categoría" onPress={agregarCategoria} />

      {/* Descripción */}
      <ThemedTextInput
        placeholder="Descripción (opcional)"
        value={descripcion}
        onChangeText={setDescripcion}
        style={{ borderWidth: 1, marginTop: 15, marginBottom: 10, padding: 5 }}
      />

      {/* Botón guardar */}
      <Button title="Guardar egreso" onPress={agregarEgreso} />
    </View>
  );
}
