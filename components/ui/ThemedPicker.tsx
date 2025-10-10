
import React, { useState, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  Pressable,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Ionicons } from '@expo/vector-icons';
import { useResponsive } from '@/hooks/useResponsive';

type PickerItem = {
  label: string;
  value: any;
};

type ThemedPickerProps = {
  items: PickerItem[];
  selectedValue: any;
  onValueChange: (value: any) => void;
  placeholder?: string;
  style?: object;
};

export function ThemedPicker({
  items,
  selectedValue,
  onValueChange,
  placeholder = 'Seleccionar...',
  style,
}: ThemedPickerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const { isSmallScreen } = useResponsive();
  const styles = getStyles(isSmallScreen);
  const pickerRef = useRef<TouchableOpacity>(null);
  const [pickerLayout, setPickerLayout] = useState<{ top: number, left: number, width: number } | null>(null);

  const selectedLabel = items.find((item) => item.value === selectedValue)?.label;

  const handleSelect = (value: any) => {
    onValueChange(value);
    setModalVisible(false);
  };

  const openPicker = () => {
    pickerRef.current?.measure((x, y, width, height, pageX, pageY) => {
      setPickerLayout({ top: pageY + height, left: pageX, width });
      setModalVisible(true);
    });
  };

  return (
    <>
      <TouchableOpacity
        ref={pickerRef}
        style={[styles.pickerButton, style]}
        onPress={openPicker}
      >
        <ThemedText style={!selectedLabel ? styles.placeholder : styles.selectedValue}>
          {selectedLabel || placeholder}
        </ThemedText>
        <Ionicons name="chevron-down" size={20} color="#888" />
      </TouchableOpacity>

      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
          {pickerLayout && (
            <View style={[styles.modalContent, { top: pickerLayout.top, left: pickerLayout.left, width: pickerLayout.width }]}>
              <FlatList
                data={items}
                keyExtractor={(item) => item.value.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.optionItem}
                    onPress={() => handleSelect(item.value)}
                  >
                    <ThemedText>{item.label}</ThemedText>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}
        </Pressable>
      </Modal>
    </>
  );
}

const getStyles = (isSmallScreen: boolean) =>
  StyleSheet.create({
    pickerButton: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#ccc',
      borderRadius: 25,
      paddingVertical: isSmallScreen ? 12 : 15,
      paddingHorizontal: 15,
      marginBottom: 15,
      backgroundColor: '#fff',
    },
    placeholder: {
      color: '#888',
    },
    selectedValue: {
      color: '#000',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.2)',
    },
    modalContent: {
      position: 'absolute',
      backgroundColor: 'white',
      borderRadius: 10,
      padding: 10,
      maxHeight: 200,
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    },
    optionItem: {
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: '#eee',
    },
  });

export default ThemedPicker;
