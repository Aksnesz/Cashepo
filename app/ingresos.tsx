import { ThemedTextInput } from '@/components/ui/themed-text-input';
import { db } from "@/firebase/firebaseConfig";
import { addDoc, collection } from "firebase/firestore";
import React, { useState } from "react";
import { TouchableOpacity, View, StyleSheet } from "react-native";
import { useResponsive } from '../hooks/useResponsive';
import { ThemedText } from '@/components/themed-text';
import ThemedPicker from '@/components/ui/ThemedPicker';

// el nombre de la funcion lo copie de un tab que estaba ya en el proyecto cuando lo creas.
export default function TabTwoScreen() {
  const [monto, setMonto] = useState("");
  const [tipo, setTipo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const { isSmallScreen } = useResponsive();

// le estoy diciendo que la coleccion se llama ingresos por si no existe se hace la coleccion ingresos y si si existe lo mete en la coleccion ingresos y asi 
  const ingresosRef = collection(db, "ingresos");

// funcion para agregar ingresos, lo que hace es que si no hay monto o tipo no hace nada
// si hay monto y tipo hace un addDoc que es agregar un documento a la coleccion ingresos
//despues de agregar el documento limpia los campos y muestra una alerta que dice que se guardo correctamente
  const agregarIngreso = async () => {
    if (!monto || !tipo) return alert("Completa al menos monto y tipo");
    await addDoc(ingresosRef, {
      fecha: new Date(),
      monto_total: parseFloat(monto),
      tipo,
      descripcion,
      uid: "HolaJoseYosoylaprueba1234",
    });
    setMonto("");
    setTipo("");
    setDescripcion("");
    alert("Ingreso guardado correctamente");
  };

  const styles = getStyles(isSmallScreen);

  const tiposDeIngreso = [
    { label: "Efectivo", value: "efectivo" },
    { label: "Tarjeta de credito/debito", value: "tcd" },
  ];

  return (
    <View style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Agregar nuevo ingreso
      </ThemedText>

      <ThemedTextInput
        placeholder="Monto total"
        keyboardType="numeric"
        value={monto}
        onChangeText={setMonto}
        style={styles.input}
      />

      <ThemedText style={styles.label}>Tipo de ingreso</ThemedText>
      <ThemedPicker
        items={tiposDeIngreso}
        selectedValue={tipo}
        onValueChange={(itemValue) => setTipo(itemValue)}
        placeholder="Selecciona un tipo"
      />

      <ThemedTextInput
        placeholder="Descripción (opcional)"
        value={descripcion}
        onChangeText={setDescripcion}
        style={styles.input}
      />

      <TouchableOpacity style={styles.button} onPress={agregarIngreso}>
        <ThemedText style={styles.buttonText}>Guardar ingreso</ThemedText>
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
});
