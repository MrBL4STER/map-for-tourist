import React, { createContext, useState, useContext } from 'react';

const MapContext = createContext();

export const useMap = () => {
  const context = useContext(MapContext);
  if (!context) {
    throw new Error('useMap must be used within MapProvider');
  }
  return context;
};

export const MapProvider = ({ children }) => {
  const [map, setMap] = useState(null);
  const [drawingMode, setDrawingMode] = useState(false);
  const [currentPoints, setCurrentPoints] = useState([]);

  const value = {
    map,
    setMap,
    drawingMode,
    setDrawingMode,
    currentPoints,
    setCurrentPoints,
  };

  return (
    <MapContext.Provider value={value}>
      {children}
    </MapContext.Provider>
  );
};