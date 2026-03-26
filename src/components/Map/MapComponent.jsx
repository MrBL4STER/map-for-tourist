import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useMap } from '../../context/MapContext';
import './MapComponent.css';

// Fix for Leaflet markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const MapComponent = ({ routes, selectedRoute, onUpdateRoute, sidebarOpen }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});
  const polylinesRef = useRef({});
  const { setMap, drawingMode, setDrawingMode, currentPoints, setCurrentPoints } = useMap();
  const [tempPolyline, setTempPolyline] = useState(null);
  const [tempMarkers, setTempMarkers] = useState([]);
  const [isMapReady, setIsMapReady] = useState(false);

  // Initialize map with limits
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    console.log('Creating map instance...');
    
    try {
      // Create map instance with zoom limits
      mapInstanceRef.current = L.map(mapRef.current, {
        center: [55.751244, 37.618423],
        zoom: 10,
        minZoom: 3,      // Минимальный зум (максимальное отдаление)
        maxZoom: 18,     // Максимальный зум (максимальное приближение)
        zoomControl: true,
        fadeAnimation: true,
        zoomAnimation: true,
        markerZoomAnimation: true
      });
      
      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
        minZoom: 3,
      }).addTo(mapInstanceRef.current);
      
      // Add scale control
      L.control.scale({
        metric: true,
        imperial: false,
        position: 'bottomleft'
      }).addTo(mapInstanceRef.current);
      
      
      console.log('Map created successfully');
      setIsMapReady(true);
      
      // Save map to context
      setMap(mapInstanceRef.current);
      
      // Force resize after a short delay
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
          console.log('Map size invalidated');
        }
      }, 200);
      
    } catch (error) {
      console.error('Error creating map:', error);
    }
    
    return () => {
      if (mapInstanceRef.current) {
        console.log('Cleaning up map...');
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        setIsMapReady(false);
      }
    };
  }, [setMap]);

  // Handle sidebar toggle
  useEffect(() => {
    if (mapInstanceRef.current && isMapReady) {
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
          console.log('Map resized due to sidebar change');
        }
      }, 300);
    }
  }, [sidebarOpen, isMapReady]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (mapInstanceRef.current && isMapReady) {
        mapInstanceRef.current.invalidateSize();
      }
    };
    
    window.addEventListener('resize', handleResize);
    
    const observer = new ResizeObserver(() => {
      if (mapInstanceRef.current && isMapReady) {
        mapInstanceRef.current.invalidateSize();
      }
    });
    
    if (mapRef.current) {
      observer.observe(mapRef.current);
    }
    
    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, [isMapReady]);

  // Draw routes - FIX: Always keep routes visible
  useEffect(() => {
    if (!mapInstanceRef.current || !isMapReady) return;

    console.log('Drawing routes...', routes);

    // Clear existing
    Object.values(markersRef.current).forEach(marker => {
      if (marker && marker.remove) marker.remove();
    });
    Object.values(polylinesRef.current).forEach(polyline => {
      if (polyline && polyline.remove) polyline.remove();
    });
    markersRef.current = {};
    polylinesRef.current = {};

    // Draw each route
    routes.forEach(route => {
      if (route.points && route.points.length > 0) {
        const latlngs = route.points.map(p => [p.lat, p.lng]);
        const isSelected = route.id === selectedRoute?.id;
        
        // Create polyline with better visibility
        const polyline = L.polyline(latlngs, {
          color: isSelected ? '#ff4444' : '#667eea',
          weight: isSelected ? 5 : 4,
          opacity: 0.9,
          lineJoin: 'round',
          lineCap: 'round',
          smoothFactor: 1.0,
          interactive: true
        }).addTo(mapInstanceRef.current);
        
        // Add tooltip on hover
        const distance = calculateDistance(route.points);
        polyline.bindTooltip(`${route.name} (${distance.toFixed(1)} км)`, {
          sticky: true,
          offset: [0, -10]
        });
        
        polylinesRef.current[route.id] = polyline;

        // Add markers with better visibility
        route.points.forEach((point, index) => {
          const isStart = index === 0;
          const isEnd = index === route.points.length - 1;
          
          const markerColor = isStart ? '#4caf50' : (isEnd ? '#ff9800' : '#667eea');
          const markerSymbol = isStart ? '🏁' : (isEnd ? '🏆' : (index + 1).toString());
          const markerSize = isStart || isEnd ? 36 : 28;
          
          const markerIcon = L.divIcon({
            html: `<div style="width: ${markerSize}px; height: ${markerSize}px; background: ${markerColor}; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: ${isStart || isEnd ? '20px' : '13px'}; font-weight: bold; color: white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); border: 2px solid white; cursor: pointer; transition: transform 0.2s;">${markerSymbol}</div>`,
            iconSize: [markerSize, markerSize],
            iconAnchor: [markerSize/2, markerSize/2],
            className: 'custom-marker'
          });
          
          const marker = L.marker([point.lat, point.lng], {
            icon: markerIcon,
            zIndexOffset: 1000 - index
          }).bindPopup(`
            <div style="min-width: 180px; padding: 4px;">
              <strong style="color: #667eea; font-size: 14px;">${route.name}</strong><br/>
              <strong>📍 Точка ${index + 1} из ${route.points.length}</strong><br/>
              🗺️ ${point.lat.toFixed(5)}°, ${point.lng.toFixed(5)}°<br/>
              ${isStart ? '🏁 Начальная точка' : isEnd ? '🏆 Конечная точка' : '📌 Промежуточная точка'}
            </div>
          `);
          
          marker.addTo(mapInstanceRef.current);
          markersRef.current[`${route.id}-${index}`] = marker;
        });
      }
    });

    // ONLY fit bounds when route is first loaded or selected, not on every scroll
    // Store the current view to avoid unwanted jumps
    const allPoints = routes.flatMap(route => route.points || []);
    if (allPoints.length > 0 && !mapInstanceRef.current._userInteracted) {
      const bounds = L.latLngBounds(allPoints.map(p => [p.lat, p.lng]));
      mapInstanceRef.current.fitBounds(bounds, { 
        padding: [50, 50],
        maxZoom: 12  // Don't zoom too close
      });
    }
  }, [routes, selectedRoute, isMapReady]);

  // Track user interaction with map
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    
    const handleUserInteraction = () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current._userInteracted = true;
      }
    };
    
    mapInstanceRef.current.on('zoomend', handleUserInteraction);
    mapInstanceRef.current.on('dragend', handleUserInteraction);
    
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.off('zoomend', handleUserInteraction);
        mapInstanceRef.current.off('dragend', handleUserInteraction);
      }
    };
  }, [isMapReady]);

  // Calculate distance helper
  const calculateDistance = (points) => {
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

  // Drawing mode handler
  useEffect(() => {
    if (!mapInstanceRef.current || !drawingMode || !isMapReady) return;

    const handleMapClick = (e) => {
      const { lat, lng } = e.latlng;
      const newPoint = { lat, lng };
      const updatedPoints = [...currentPoints, newPoint];
      setCurrentPoints(updatedPoints);
      
      // Add temporary marker
      const tempIcon = L.divIcon({
        html: '<div style="width: 14px; height: 14px; background: #ffaa44; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 6px rgba(0,0,0,0.5); animation: pulse 1s infinite;"></div>',
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });
      
      const marker = L.marker([lat, lng], { icon: tempIcon }).addTo(mapInstanceRef.current);
      setTempMarkers(prev => [...prev, marker]);
      
      // Update temporary polyline
      if (updatedPoints.length > 1) {
        if (tempPolyline) tempPolyline.remove();
        const latlngs = updatedPoints.map(p => [p.lat, p.lng]);
        const newPolyline = L.polyline(latlngs, {
          color: '#ffaa44',
          weight: 4,
          opacity: 0.8,
          dashArray: '5, 10'
        }).addTo(mapInstanceRef.current);
        setTempPolyline(newPolyline);
      }
    };

    mapInstanceRef.current.on('click', handleMapClick);
    
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.off('click', handleMapClick);
      }
    };
  }, [drawingMode, currentPoints, setCurrentPoints, tempPolyline, isMapReady]);

  const finishDrawing = () => {
    if (selectedRoute && currentPoints.length > 0) {
      const updatedRoute = {
        ...selectedRoute,
        points: [...(selectedRoute.points || []), ...currentPoints]
      };
      onUpdateRoute(updatedRoute);
    }
    
    tempMarkers.forEach(m => m.remove());
    if (tempPolyline) tempPolyline.remove();
    setTempMarkers([]);
    setTempPolyline(null);
    setCurrentPoints([]);
    setDrawingMode(false);
  };

  const cancelDrawing = () => {
    tempMarkers.forEach(m => m.remove());
    if (tempPolyline) tempPolyline.remove();
    setTempMarkers([]);
    setTempPolyline(null);
    setCurrentPoints([]);
    setDrawingMode(false);
  };

  // Reset user interaction flag when new route is added
  const resetViewToRoute = () => {
    if (mapInstanceRef.current && selectedRoute?.points?.length > 0) {
      const points = selectedRoute.points.map(p => [p.lat, p.lng]);
      const bounds = L.latLngBounds(points);
      mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
      mapInstanceRef.current._userInteracted = false;
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div 
        ref={mapRef} 
        style={{ width: '100%', height: '100%', minHeight: '500px' }}
      />
      
      {drawingMode && (
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.9)',
          backdropFilter: 'blur(10px)',
          borderRadius: '16px',
          padding: '12px 24px',
          display: 'flex',
          gap: '20px',
          zIndex: 1000,
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
        }}>
          <div style={{ color: 'white', display: 'flex', gap: '15px', alignItems: 'center' }}>
            <span style={{ background: '#ffaa44', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
              ✏️ РЕЖИМ РИСОВАНИЯ
            </span>
            <span>Точек добавлено: <strong>{currentPoints.length}</strong></span>
          </div>
          <button 
            onClick={finishDrawing}
            disabled={currentPoints.length === 0}
            style={{
              padding: '8px 24px',
              background: currentPoints.length === 0 ? '#666' : '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              cursor: currentPoints.length === 0 ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              transition: 'all 0.2s'
            }}
          >
            ✓ Сохранить
          </button>
          <button 
            onClick={cancelDrawing}
            style={{
              padding: '8px 24px',
              background: '#f44336',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: 'bold',
              transition: 'all 0.2s'
            }}
          >
            ✕ Отмена
          </button>
        </div>
      )}

      {selectedRoute && selectedRoute.points?.length > 0 && !drawingMode && (
        <button
          onClick={resetViewToRoute}
          style={{
            position: 'absolute',
            bottom: '20px',
            right: '20px',
            background: 'white',
            border: 'none',
            borderRadius: '40px',
            padding: '10px 16px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            zIndex: 1000,
            fontSize: '14px',
            fontWeight: '500',
            color: '#667eea'
          }}
        >
          🗺️ Центрировать маршрут
        </button>
      )}
    </div>
  );
};

export default MapComponent;