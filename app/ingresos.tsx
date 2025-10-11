import { ThemedText } from '@/components/themed-text';
import { ThemedTextInput } from '@/components/ui/themed-text-input';
import ThemedPicker from '@/components/ui/ThemedPicker';
import Toast, { ToastHandle } from '@/components/ui/Toast';
import { db } from "@/firebase/firebaseConfig";
import { getCurrentUser } from "@/firebase/userStorage";
import { addDoc, collection } from "firebase/firestore";
import React, { useRef, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { useResponsive } from '../hooks/useResponsive';

export default function TabTwoScreen() {
  const [monto, setMonto] = useState("");
  const [tipo, setTipo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [loading, setLoading] = useState(false);
  const { isMobile } = useResponsive();
  const toastRef = useRef<ToastHandle | null>(null);

  const ingresosRef = collection(db, "ingresos");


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
  const agregarIngreso = async () => {
    if (!monto || !tipo) {
      toastRef.current?.show('Completa al menos monto y tipo', 'error');
      return;
    }

    if (monto.length > 7) {
      toastRef.current?.show('Monto no puede tener más de 6 dígitos', 'error');
      return;
    }
const montoNumber = parseFloat(monto);
    if (isNaN(montoNumber) || montoNumber < 1) {
      toastRef.current?.show('Monto inválido. Debe ser igual o mayor a 1', 'error');
      return;
    }

    try {
      setLoading(true);

      const currentUser = await getCurrentUser();
      let username = 'Anónimo';
      let userId = 'anonymous';

      if (currentUser) {
        username = currentUser.username || currentUser.user || currentUser.email || `Usuario_${currentUser.id}`;
        userId = currentUser.id;
      }

      await addDoc(ingresosRef, {
        fecha: new Date(),
        monto_total: montoNumber,
        tipo,
        descripcion,
        username,
        userId,
        createdBy: userId,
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

  const styles = getStyles(isMobile);

  const tiposDeIngreso = [
    { label: "Efectivo", value: "efectivo" },
    { label: "Tarjeta de credito/debito", value: "tcd" },
  ];

  return (
    <View style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Agregar Nuevo Ingreso
      </ThemedText>

<ThemedTextInput
        placeholder="Monto total"
        keyboardType="numeric"
        value={monto}
        onChangeText={handleMontoChange}
        style={styles.input}
        maxLength={7}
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
});