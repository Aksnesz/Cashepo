import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function Dashboard() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>
      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={[styles.button, styles.ingreso]} onPress={() => {}}>
          <Text style={styles.buttonText}>Registrar ingreso</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.egreso]} onPress={() => {}}>
          <Text style={styles.buttonText}>Registrar egreso</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.admin]} onPress={() => router.push('/dashboardadmin')}>
          <Text style={styles.buttonText}>Admin</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 24,
  },
  buttonsContainer: {
    gap: 16,
  },
  button: {
    paddingVertical: 24,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ingreso: {
    backgroundColor: '#4CAF50',
  },
  egreso: {
    backgroundColor: '#F44336',
  },
  admin: {
    backgroundColor: '#1976D2',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
});
