import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function Dashboard() {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.topRightButton} onPress={() => {}}>
        <Text style={styles.topRightButtonText}>nuevo lacayo</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Dashboard</Text>
      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={[styles.button, styles.ingreso]} onPress={() => {}}>
          <Text style={styles.buttonText}>Registrar ingreso</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.egreso]} onPress={() => {}}>
          <Text style={styles.buttonText}>Registrar egreso</Text>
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
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  topRightButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#1976D2',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    zIndex: 10,
  },
  topRightButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
