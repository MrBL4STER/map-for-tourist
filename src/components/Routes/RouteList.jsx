import React from 'react';
import { FaTrash, FaEdit, FaMapMarkerAlt } from 'react-icons/fa';
import './RouteList.css';

const RouteList = ({ routes, selectedRoute, onSelectRoute, onDeleteRoute }) => {
  const calculateDistance = (points) => {
    if (!points || points.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      const lat1 = points[i-1].lat;
      const lon1 = points[i-1].lng;
      const lat2 = points[i].lat;
      const lon2 = points[i].lng;
      const R = 6371;
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      total += R * c;
    }
    return total;
  };

  return (
    <div className="route-list">
      {routes.length === 0 ? (
        <div className="empty-state">
          <p>Нет созданных маршрутов</p>
          <p className="empty-state-hint">Нажмите "+" чтобы создать новый маршрут</p>
        </div>
      ) : (
        routes.map(route => (
          <div
            key={route.id}
            className={`route-item ${selectedRoute?.id === route.id ? 'selected' : ''}`}
            onClick={() => onSelectRoute(route)}
          >
            <div className="route-header">
              <div className="route-icon">
                <FaMapMarkerAlt />
              </div>
              <div className="route-info">
                <h4>{route.name}</h4>
                <p className="route-description">{route.description || 'Без описания'}</p>
                <div className="route-stats">
                  <span>📍 {route.points?.length || 0} точек</span>
                  <span>📏 {calculateDistance(route.points).toFixed(1)} км</span>
                </div>
              </div>
              <button
                className="delete-route-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm('Удалить маршрут?')) {
                    onDeleteRoute(route.id);
                  }
                }}
              >
                <FaTrash />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default RouteList;