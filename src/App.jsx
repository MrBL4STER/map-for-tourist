import React, { useState, useEffect } from 'react';
import Header from './components/Common/Header';
import Sidebar from './components/Sidebar/Sidebar';
import MapComponent from './components/Map/MapComponent';
import MapControls from './components/Map/MapControls';
import { MapProvider } from './context/MapContext';
import './styles/global.css';

function App() {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Load saved routes from localStorage
  useEffect(() => {
    const savedRoutes = localStorage.getItem('touristRoutes');
    if (savedRoutes) {
      setRoutes(JSON.parse(savedRoutes));
    }
  }, []);

  // Save routes to localStorage
  useEffect(() => {
    localStorage.setItem('touristRoutes', JSON.stringify(routes));
  }, [routes]);

  const addRoute = (route) => {
    setRoutes([...routes, { ...route, id: Date.now(), points: [] }]);
    setSelectedRoute({ ...route, id: Date.now(), points: [] });
  };

  const updateRoute = (updatedRoute) => {
    setRoutes(routes.map(route => 
      route.id === updatedRoute.id ? updatedRoute : route
    ));
    setSelectedRoute(updatedRoute);
  };

  const deleteRoute = (routeId) => {
    setRoutes(routes.filter(route => route.id !== routeId));
    if (selectedRoute?.id === routeId) {
      setSelectedRoute(null);
    }
  };

  const clearRoutePoints = () => {
    if (selectedRoute) {
      const updatedRoute = { ...selectedRoute, points: [] };
      updateRoute(updatedRoute);
    }
  };

  return (
    <MapProvider>
      <div className="app">
        <Header toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        <div className="main-container">
          {isSidebarOpen && (
            <Sidebar
              routes={routes}
              selectedRoute={selectedRoute}
              onSelectRoute={setSelectedRoute}
              onAddRoute={addRoute}
              onDeleteRoute={deleteRoute}
              onUpdateRoute={updateRoute}
            />
          )}
          <div style={{ flex: 1, position: 'relative' }}>
            <MapComponent
              routes={routes}
              selectedRoute={selectedRoute}
              onUpdateRoute={updateRoute}
              sidebarOpen={isSidebarOpen}  // ← Добавьте эту строку
            />
            <MapControls 
              selectedRoute={selectedRoute}
              onClearPoints={clearRoutePoints}
            />
          </div>
        </div>
      </div>
    </MapProvider>
  );
}

export default App;