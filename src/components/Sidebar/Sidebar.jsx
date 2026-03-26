import React, { useState } from 'react';
import RouteList from '../Routes/RouteList';
import RouteForm from '../Routes/RouteForm';
import Modal from '../UI/Modal';
import { FaPlus } from 'react-icons/fa';
import './Sidebar.css';

const Sidebar = ({ 
  routes, 
  selectedRoute, 
  onSelectRoute, 
  onAddRoute, 
  onDeleteRoute,
  onUpdateRoute 
}) => {
  const [showForm, setShowForm] = useState(false);

  const handleSaveRoute = (routeData) => {
    onAddRoute(routeData);
    setShowForm(false);
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Маршруты</h2>
        <button 
          className="add-route-btn"
          onClick={() => setShowForm(true)}
          title="Создать новый маршрут"
        >
          <FaPlus />
        </button>
      </div>

      <RouteList
        routes={routes}
        selectedRoute={selectedRoute}
        onSelectRoute={onSelectRoute}
        onDeleteRoute={onDeleteRoute}
      />

      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="Создать новый маршрут"
        size="medium"
      >
        <RouteForm
          onSave={handleSaveRoute}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
    </div>
  );
};

export default Sidebar;