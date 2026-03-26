import React from 'react';
import { FaMapMarkerAlt, FaClock, FaMountain, FaRuler, FaCalendar } from 'react-icons/fa';
import './RouteDetails.css';

const RouteDetails = ({ route, onClose }) => {
  if (!route) return null;

  const calculateTotalDistance = (points) => {
    if (!points || points.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      const R = 6371;
      const lat1 = points[i-1].lat * Math.PI / 180;
      const lat2 = points[i].lat * Math.PI / 180;
      const deltaLat = (points[i].lat - points[i-1].lat) * Math.PI / 180;
      const deltaLng = (points[i].lng - points[i-1].lng) * Math.PI / 180;
      
      const a = Math.sin(deltaLat/2) * Math.sin(deltaLat/2) +
                Math.cos(lat1) * Math.cos(lat2) *
                Math.sin(deltaLng/2) * Math.sin(deltaLng/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      total += R * c;
    }
    return total;
  };

  const getDifficultyText = (difficulty) => {
    switch(difficulty) {
      case 'easy': return 'Легкий';
      case 'medium': return 'Средний';
      case 'hard': return 'Сложный';
      default: return 'Не указано';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch(difficulty) {
      case 'easy': return '#48bb78';
      case 'medium': return '#ed8936';
      case 'hard': return '#f56565';
      default: return '#a0aec0';
    }
  };

  const distance = calculateTotalDistance(route.points);
  const formattedDate = route.createdAt ? new Date(route.createdAt).toLocaleDateString('ru-RU') : 'Не указано';

  return (
    <div className="route-details">
      <div className="route-details-header">
        <h3>{route.name}</h3>
        {onClose && (
          <button className="close-details" onClick={onClose}>×</button>
        )}
      </div>
      
      {route.description && (
        <div className="detail-section">
          <p className="route-description-text">{route.description}</p>
        </div>
      )}
      
      <div className="detail-section">
        <div className="detail-item">
          <FaRuler className="detail-icon" />
          <div>
            <div className="detail-label">Общая протяженность</div>
            <div className="detail-value">{distance.toFixed(1)} км</div>
          </div>
        </div>
        
        <div className="detail-item">
          <FaMapMarkerAlt className="detail-icon" />
          <div>
            <div className="detail-label">Количество точек</div>
            <div className="detail-value">{route.points?.length || 0}</div>
          </div>
        </div>
        
        <div className="detail-item">
          <FaMountain className="detail-icon" style={{ color: getDifficultyColor(route.difficulty) }} />
          <div>
            <div className="detail-label">Сложность</div>
            <div className="detail-value" style={{ color: getDifficultyColor(route.difficulty) }}>
              {getDifficultyText(route.difficulty)}
            </div>
          </div>
        </div>
        
        {route.estimatedTime && (
          <div className="detail-item">
            <FaClock className="detail-icon" />
            <div>
              <div className="detail-label">Предполагаемое время</div>
              <div className="detail-value">{route.estimatedTime} ч.</div>
            </div>
          </div>
        )}
        
        <div className="detail-item">
          <FaCalendar className="detail-icon" />
          <div>
            <div className="detail-label">Дата создания</div>
            <div className="detail-value">{formattedDate}</div>
          </div>
        </div>
      </div>
      
      {route.points && route.points.length > 0 && (
        <div className="detail-section">
          <h4>Точки маршрута</h4>
          <div className="points-list">
            {route.points.map((point, index) => (
              <div key={index} className="point-item">
                <span className="point-number">{index + 1}</span>
                <span className="point-coords">
                  {point.lat.toFixed(4)}°, {point.lng.toFixed(4)}°
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RouteDetails;