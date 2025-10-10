import React, { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';

export type ThemedTextInputProps = TextInputProps & {
  // placeholder prop will be forwarded but hidden on focus
};

export function ThemedTextInput({ style, placeholder, onFocus, onBlur, ...rest }: ThemedTextInputProps) {
  const [focused, setFocused] = useState(false);
  const { isMobile } = useResponsive();

  const handleFocus: ThemedTextInputProps['onFocus'] = (e) => {
    setFocused(true);
    if (onFocus) onFocus(e as any);
  };

  const handleBlur: ThemedTextInputProps['onBlur'] = (e) => {
    setFocused(false);
    if (onBlur) onBlur(e as any);
  };

  const styles = getStyles(isMobile);

  return (
    <TextInput
      {...rest}
      placeholder={!focused ? placeholder : undefined}
      placeholderTextColor="#9E9E9E"
      onFocus={handleFocus}
      onBlur={handleBlur}
      style={[styles.input, focused ? styles.inputFocused : undefined, style]}
    />
  );
}

const getStyles = (isMobile: boolean) => StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: '#000',
    paddingVertical: isMobile ? 10 : 12,
    paddingHorizontal: isMobile ? 12 : 15,
    borderRadius: isMobile ? 20 : 25,
    marginBottom: 12,
  },
  inputFocused: {
    borderColor: '#4CAF50',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },
});

export default ThemedTextInput;