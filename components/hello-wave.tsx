import Animated from 'react-native-reanimated';
import { useResponsive } from '../hooks/useResponsive';

export function HelloWave() {
  const { isSmallScreen } = useResponsive();
  return (
    <Animated.Text
      style={{
        fontSize: isSmallScreen ? 24 : 28,
        lineHeight: isSmallScreen ? 28 : 32,
        marginTop: -6,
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
