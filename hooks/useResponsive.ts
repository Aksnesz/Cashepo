import { Dimensions, ScaledSize } from 'react-native';
import { useEffect, useState } from 'react';

interface Responsive { 
  width: number;
  height: number;
  isSmallScreen: boolean;
  isMediumScreen: boolean;
  isLargeScreen: boolean;
}

export const useResponsive = (): Responsive => {
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  useEffect(() => {
    const onChange = ({ window }: { window: ScaledSize }) => {
      setDimensions(window);
    };

    const subscription = Dimensions.addEventListener('change', onChange);

    return () => {
      if (subscription?.remove) {
        subscription.remove();
      } else {
        // Backwards compatibility for older RN versions
        Dimensions.removeEventListener('change', onChange);
      }
    };
  }, []);

  const { width, height } = dimensions;

  const isSmallScreen = width < 375;
  const isMediumScreen = width >= 375 && width < 425;
  const isLargeScreen = width >= 425;

  return { width, height, isSmallScreen, isMediumScreen, isLargeScreen };
};
