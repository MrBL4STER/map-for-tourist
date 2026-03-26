import { useEffect } from 'react';

export const useMapEvents = (map, events) => {
  useEffect(() => {
    if (!map) return;
    
    Object.entries(events).forEach(([event, handler]) => {
      map.on(event, handler);
    });
    
    return () => {
      Object.entries(events).forEach(([event, handler]) => {
        map.off(event, handler);
      });
    };
  }, [map, events]);
};