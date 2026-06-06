import { useWindowDimensions } from 'react-native';

export const CONTENT_MAX_WIDTH = 800;

export const useResponsive = () => {
  const { width } = useWindowDimensions();
  
  const isCompact = width < 600;
  const horizontalPadding = isCompact ? 16 : Math.max(24, (width - CONTENT_MAX_WIDTH) / 2 + 24);
  const fabBottom = isCompact ? 20 : 32;
  const titleSize = isCompact ? 24 : 32;

  return {
    horizontalPadding,
    width,
    fabBottom,
    titleSize,
    isCompact,
  };
};
