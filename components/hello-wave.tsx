import Animated from 'react-native-reanimated';
import { useResponsive } from '../hooks/useResponsive';

export function HelloWave() {
  const { isMobile } = useResponsive();
  return (
    <Animated.Text
      style={{
        fontSize: isMobile ? 24 : 28,
        lineHeight: isMobile ? 28 : 32,
        marginTop: -6,
        // The animation properties below are not standard React Native styles
        // and might be specific to a web-only implementation or a library.
        // Keeping them as they are.
        animationName: {
          '50%': { transform: [{ rotate: '25deg' }] },
        },
        animationIterationCount: 4,
        animationDuration: '300ms',
      }}>
      👋
    </Animated.Text>
  );
}