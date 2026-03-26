import React from 'react';
import { FaDrawPolygon, FaStop, FaTrash, FaMapMarkedAlt } from 'react-icons/fa';
import { useMap } from '../../context/MapContext';
import './MapControls.css';

const MapControls = ({ selectedRoute, onClearPoints }) => {
  const { drawingMode, setDrawingMode, currentPoints, setCurrentPoints } = useMap();

  const startDrawing = () => {
    if (!selectedRoute) {
      alert('Сначала выберите или создайте маршрут');
      return;
    }
    setDrawingMode(true);
    setCurrentPoints([]);
  };

  const stopDrawing = () => {
    setDrawingMode(false);
    setCurrentPoints([]);
  };

  const clearPoints = () => {
    if (window.confirm('Очистить все точки маршрута?')) {
      onClearPoints();
    }
  };

  return (
    <div className="map-controls">
      <div className="controls-group">
        <button
          className={`control-btn ${drawingMode ? 'active' : ''}`}
          onClick={startDrawing}
          disabled={drawingMode}
          title="Добавить точки на карту"
        >
          <FaDrawPolygon />
          <span>Рисовать</span>
        </button>
        
        {drawingMode && (
          <button
            className="control-btn stop"
            onClick={stopDrawing}
            title="Остановить рисование"
          >
            <FaStop />
            <span>Стоп</span>
          </button>
        )}
        
        <button
          className="control-btn"
          onClick={clearPoints}
          disabled={!selectedRoute || selectedRoute.points?.length === 0}
          title="Очистить маршрут"
        >
          <FaTrash />
          <span>Очистить</span>
        </button>
      </div>
      
      <div className="controls-info">
        {drawingMode ? (
          <div className="info-message drawing">
            <FaMapMarkedAlt />
            <span>Режим рисования: кликайте на карту для добавления точек</span>
          </div>
        ) : selectedRoute ? (
          <div className="info-message">
            <span>Выбран маршрут: <strong>{selectedRoute.name}</strong></span>
          </div>
        ) : (
          <div className="info-message warning">
            <span>Выберите или создайте маршрут для начала работы</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapControls;