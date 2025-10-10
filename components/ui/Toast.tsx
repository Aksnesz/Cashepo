import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastHandle {
  show: (message: string, type?: ToastType) => void;
}

const Toast = forwardRef<ToastHandle, object>((_props, ref) => {
  const [message, setMessage] = useState('');
  const [type, setType] = useState<ToastType>('info');
  const [visible, setVisible] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;
  const hideTimeout = useRef<number | null>(null);

  useImperativeHandle(ref, () => ({
    show(msg: string, t: ToastType = 'info') {
      setMessage(msg);
      setType(t);
      setVisible(true);
    },
  }));

  useEffect(() => {
    if (visible) {
      // appear
      Animated.timing(anim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();

      // auto hide
      hideTimeout.current = (setTimeout(() => {
        Animated.timing(anim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start(() => setVisible(false));
      }, 3000) as unknown) as number;
    }

    return () => {
      if (hideTimeout.current) {
        clearTimeout(hideTimeout.current as any);
        hideTimeout.current = null;
      }
    };
  }, [visible, anim]);

  if (!visible) return null;

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] });
  let backgroundColor = '#333';
  if (type === 'success') {
    backgroundColor = '#4CAF50';
  } else if (type === 'error') {
    backgroundColor = '#E53935';
  }

  return (
    <Animated.View pointerEvents="none" style={[styles.wrapper, { transform: [{ translateY }], opacity: anim }]}> 
      <View style={[styles.toast, { backgroundColor }]}> 
        <Text style={styles.text}>{message}</Text>
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 40,
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 9999,
  },
  toast: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    minWidth: 120,
    maxWidth: '100%',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  text: {
    color: '#fff',
    fontSize: 14,
  },
});

Toast.displayName = 'Toast';

export default Toast;
