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
  const { isMobile } = useResponsive();
  const styles = getStyles(isMobile);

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

const getStyles = (isMobile: boolean) => StyleSheet.create({
  default: {
    fontSize: isMobile ? 14 : 16,
    lineHeight: isMobile ? 20 : 24,
    // body text uses Open Sans regular
    fontFamily: 'OpenSans_400Regular',
  },
  defaultSemiBold: {
    fontSize: isMobile ? 14 : 16,
    lineHeight: isMobile ? 20 : 24,
    // prefer Open Sans semi-bold if available
    fontFamily: 'OpenSans_600SemiBold',
  },
  title: {
    fontSize: isMobile ? 28 : 32,
    // headers use Lato bold
    fontFamily: 'Lato_700Bold',
    lineHeight: isMobile ? 28 : 32,
  },
  subtitle: {
    fontSize: isMobile ? 18 : 20,
    fontFamily: 'Lato_700Bold',
  },
  link: {
    lineHeight: isMobile ? 26 : 30,
    fontSize: isMobile ? 14 : 16,
    color: '#0a7ea4',
  },
});