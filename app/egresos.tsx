import React, { useEffect, useState } from "react";
import { View, TextInput, Button, Text, FlatList, Alert } from "react-native";
import { Picker } from "@react-native-picker/picker";
import {
  collection,
  addDoc,
  getDocs,
  onSnapshot,
} from "firebase/firestore";
import { db } from "@/firebase/firebaseConfig";

export default function TabEgresosScreen() {
  const [monto, setMonto] = useState("");
  const [categoria, setCategoria] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categorias, setCategorias] = useState<string[]>([]);
  const [nuevaCategoria, setNuevaCategoria] = useState("");

  const egresosRef = collection(db, "egresos");
  const categoriasRef = collection(db, "categorias");

  // 🧩 Cargar categorías desde Firestore en tiempo real
  useEffect(() => {
    const unsubscribe = onSnapshot(categoriasRef, (snapshot) => {
      const lista = snapshot.docs
        .map((doc) => doc.data().nombre)
        .filter((n) => n); // filtra vacíos
      setCategorias(lista);
    });

    return () => unsubscribe();
  }, []);

  // ➕ Agregar nueva categoría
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

  // 💸 Agregar nuevo egreso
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
      Alert.alert("Éxito", "Egreso guardado correctamente");
    } catch (error) {
      Alert.alert("Error", String(error));
    }
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
        Registrar nuevo egreso
      </Text>

      {/* Monto */}
      <TextInput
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
      <TextInput
        placeholder="Ej: Mantenimiento, Gasolina, etc."
        value={nuevaCategoria}
        onChangeText={setNuevaCategoria}
        style={{ borderWidth: 1, marginBottom: 10, padding: 5 }}
      />
      <Button title="Agregar categoría" onPress={agregarCategoria} />

      {/* Descripción */}
      <TextInput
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
