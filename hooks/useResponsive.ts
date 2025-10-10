import { Dimensions, ScaledSize } from 'react-native';
import { useEffect, useState } from 'react';

interface Responsive { 
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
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

  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  return { width, height, isMobile, isTablet, isDesktop };
};