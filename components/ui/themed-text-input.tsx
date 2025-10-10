import React, { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps } from 'react-native';

export type ThemedTextInputProps = TextInputProps & {
  // placeholder prop will be forwarded but hidden on focus
};

export function ThemedTextInput({ style, placeholder, onFocus, onBlur, ...rest }: ThemedTextInputProps) {
  const [focused, setFocused] = useState(false);

  const handleFocus: ThemedTextInputProps['onFocus'] = (e) => {
    setFocused(true);
    if (onFocus) onFocus(e as any);
  };

  const handleBlur: ThemedTextInputProps['onBlur'] = (e) => {
    setFocused(false);
    if (onBlur) onBlur(e as any);
  };

  return (
    <TextInput
      {...rest}
      placeholder={!focused ? placeholder : undefined}
      onFocus={handleFocus}
      onBlur={handleBlur}
      style={[styles.input, focused ? styles.inputFocused : undefined, style]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: '#000',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 26,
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
