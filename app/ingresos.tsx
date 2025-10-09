import React, { useState } from "react";
import { View, TextInput, Button, Text } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { collection, addDoc } from "firebase/firestore";
import { db } from "@/firebase/firebaseConfig";

export default function TabTwoScreen() {
  const [monto, setMonto] = useState("");
  const [tipo, setTipo] = useState("");
  const [descripcion, setDescripcion] = useState("");

  const ingresosRef = collection(db, "ingresos");

  const agregarIngreso = async () => {
    if (!monto || !tipo) return alert("Completa al menos monto y tipo");
    await addDoc(ingresosRef, {
      fecha: new Date(),
      monto_total: parseFloat(monto),
      tipo,
      descripcion,
    });
    setMonto("");
    setTipo("");
    setDescripcion("");
    alert("Ingreso guardado correctamente");
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
        Agregar nuevo ingreso
      </Text>

      <TextInput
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
        <Picker.Item label="Venta" value="venta" />
        <Picker.Item label="Servicio" value="servicio" />
        <Picker.Item label="Salario" value="salario" />
        <Picker.Item label="Inversión" value="inversion" />
        <Picker.Item label="Otro" value="otro" />
      </Picker>

      <TextInput
        placeholder="Descripción (opcional)"
        value={descripcion}
        onChangeText={setDescripcion}
        style={{ borderWidth: 1, marginBottom: 10, padding: 5 }}
      />

      <Button title="Guardar ingreso" onPress={agregarIngreso} />
    </View>
  );
}
