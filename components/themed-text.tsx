import { StyleSheet, Text, type TextProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';
import { useResponsive } from '../hooks/useResponsive';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...rest
}: ThemedTextProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');
  const { isSmallScreen } = useResponsive();
  const styles = getStyles(isSmallScreen);

  return (
    <Text
      style={[
        { color },
        type === 'default' ? styles.default : undefined,
        type === 'title' ? styles.title : undefined,
        type === 'defaultSemiBold' ? styles.defaultSemiBold : undefined,
        type === 'subtitle' ? styles.subtitle : undefined,
        type === 'link' ? styles.link : undefined,
        style,
      ]}
      {...rest}
    />
  );
}

const getStyles = (isSmallScreen: boolean) => StyleSheet.create({
  default: {
    fontSize: isSmallScreen ? 14 : 16,
    lineHeight: isSmallScreen ? 20 : 24,
    // body text uses Open Sans regular
    fontFamily: 'OpenSans_400Regular',
  },
  defaultSemiBold: {
    fontSize: isSmallScreen ? 14 : 16,
    lineHeight: isSmallScreen ? 20 : 24,
    // prefer Open Sans semi-bold if available
    fontFamily: 'OpenSans_600SemiBold',
  },
  title: {
    fontSize: isSmallScreen ? 28 : 32,
    // headers use Lato bold
    fontFamily: 'Lato_700Bold',
    lineHeight: isSmallScreen ? 28 : 32,
  },
  subtitle: {
    fontSize: isSmallScreen ? 18 : 20,
    fontFamily: 'Lato_700Bold',
  },
  link: {
    lineHeight: isSmallScreen ? 26 : 30,
    fontSize: isSmallScreen ? 14 : 16,
    color: '#0a7ea4',
  },
});
