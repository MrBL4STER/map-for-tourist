import { useEffect } from 'react';

export const useMapResize = (map, dependencies = []) => {
  useEffect(() => {
    if (!map) return;
    
    // Небольшая задержка для завершения CSS анимации
    const timeoutId = setTimeout(() => {
      map.invalidateSize();
      console.log('Map resized');
    }, 300);
    
    return () => clearTimeout(timeoutId);
  }, [map, ...dependencies]);
};