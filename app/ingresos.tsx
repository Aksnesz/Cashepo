import { ThemedText } from '@/components/themed-text';
import { ThemedTextInput } from '@/components/ui/themed-text-input';
import ThemedPicker from '@/components/ui/ThemedPicker';
import Toast, { ToastHandle } from '@/components/ui/Toast';
import { auth, db } from "@/firebase/firebaseConfig";
import { addDoc, collection, doc, getDoc } from "firebase/firestore";
import React, { useRef, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { useResponsive } from '../hooks/useResponsive';

// el nombre de la funcion lo copie de un tab que estaba ya en el proyecto cuando lo creas.
export default function TabTwoScreen() {
  const [monto, setMonto] = useState("");
  const [tipo, setTipo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [loading, setLoading] = useState(false);
  const { isSmallScreen } = useResponsive();
  const toastRef = useRef<ToastHandle | null>(null);

// le estoy diciendo que la coleccion se llama ingresos por si no existe se hace la coleccion ingresos y si si existe lo mete en la coleccion ingresos y asi 
  const ingresosRef = collection(db, "ingresos");

// funcion para agregar ingresos, lo que hace es que si no hay monto o tipo no hace nada
// si hay monto y tipo hace un addDoc que es agregar un documento a la coleccion ingresos
//despues de agregar el documento limpia los campos y muestra una alerta que dice que se guardo correctamente
  const agregarIngreso = async () => {
    if (!monto || !tipo) {
      toastRef.current?.show('Completa al menos monto y tipo', 'error');
      return;
    }
    const montoNumber = parseFloat(monto);
    if (isNaN(montoNumber) || montoNumber <= 0) {
      toastRef.current?.show('Monto inválido. Debe ser mayor a 0', 'error');
      return;
    }

    const user = auth.currentUser;
    let username = user?.displayName ?? user?.email ?? user?.uid;
  console.debug('auth.currentUser:', user);

    // Si existe usuario autenticado, intentar leer su documento en users/{uid}
    if (user?.uid) {
      try {
        const userDocRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userDocRef);
        if (userSnap.exists()) {
          const data = userSnap.data() as any;
          console.debug('users/{uid} doc data:', data);
          // soportar varios nombres de campo posibles
          username = data?.username ?? data?.user ?? data?.name ?? username;
        }
      } catch (err) {
        console.warn("No se pudo leer users/{uid} para obtener username:", err);
        // seguir con el valor de username ya calculado
      }
    }

    try {
      setLoading(true);
      // Asegurar que username no sea undefined ni cadena vacía
      if (username === undefined || username === null || username === '') {
        username = 'anonymous';
      }
      console.debug('final username to save:', username);
      await addDoc(ingresosRef, {
        fecha: new Date(),
        monto_total: montoNumber,
        tipo,
        descripcion,
        username,
      });
  setMonto("");
  setTipo("");
  setDescripcion("");
  toastRef.current?.show('Ingreso guardado correctamente', 'success');
    } catch (err: any) {
  console.error("Error guardando ingreso:", err);
  toastRef.current?.show('Error al guardar ingreso: ' + (err?.message ?? String(err)), 'error');
    } finally {
      setLoading(false);
    }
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

      <TouchableOpacity style={styles.button} onPress={agregarIngreso} disabled={loading}>
        <ThemedText style={styles.buttonText}>{loading ? 'Guardando...' : 'Guardar ingreso'}</ThemedText>
      </TouchableOpacity>
      <Toast ref={toastRef} />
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
