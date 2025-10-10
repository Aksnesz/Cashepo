import { ThemedTextInput } from '@/components/ui/themed-text-input';
import { db } from "@/firebase/firebaseConfig";
import { Picker } from "@react-native-picker/picker";
import { addDoc, collection } from "firebase/firestore";
import React, { useState } from "react";
import { Button, Text, View } from "react-native";

// el nombre de la funcion lo copie de un tab que estaba ya en el proyecto cuando lo creas.
export default function TabTwoScreen() {
  const [monto, setMonto] = useState("");
  const [tipo, setTipo] = useState("");
  const [descripcion, setDescripcion] = useState("");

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

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 18, fontFamily: 'Lato_700Bold', marginBottom: 10 }}>
        Agregar nuevo ingreso
      </Text>

      <ThemedTextInput
        placeholder="Monto total"
        keyboardType="numeric"
        value={monto}
        onChangeText={setMonto}
        style={{ borderWidth: 1, marginBottom: 10, padding: 5 }}
      />

      <Text style={{ marginBottom: 5 }}>Tipo de ingreso</Text>
      <Picker
        selectedValue={tipo}
        onValueChange={(itemValue) => setTipo(itemValue)}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          marginBottom: 10,
        }}
      >
        <Picker.Item label="Selecciona un tipo" value="" />
        <Picker.Item label="Efectivo" value="efectivo" />
        <Picker.Item label="Tarjeta de credito/debito" value="tcd" />
      </Picker>

      <ThemedTextInput
        placeholder="Descripción (opcional)"
        value={descripcion}
        onChangeText={setDescripcion}
        style={{ borderWidth: 1, marginBottom: 10, padding: 5 }}
      />

      <Button title="Guardar ingreso" onPress={agregarIngreso} />
    </View>
  );
}
