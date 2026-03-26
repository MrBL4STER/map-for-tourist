import React, { useState } from 'react';
import './RouteForm.css';

const RouteForm = ({ onSave, onCancel }) => {
  const [routeName, setRouteName] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('easy');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    if (!routeName.trim()) {
      newErrors.routeName = 'Введите название маршрута';
    } else if (routeName.length < 3) {
      newErrors.routeName = 'Название должно быть минимум 3 символа';
    } else if (routeName.length > 50) {
      newErrors.routeName = 'Название не более 50 символов';
    }
    
    if (estimatedTime && (isNaN(estimatedTime) || estimatedTime <= 0 || estimatedTime > 24)) {
      newErrors.estimatedTime = 'Время от 0.5 до 24 часов';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSave({
        name: routeName.trim(),
        description: description.trim(),
        difficulty,
        estimatedTime: estimatedTime ? parseFloat(estimatedTime) : null,
        points: [],
        createdAt: new Date().toISOString()
      });
    }
  };

  const difficultyOptions = [
    { value: 'easy', label: '🟢 Легкий', desc: 'Для начинающих' },
    { value: 'medium', label: '🟡 Средний', desc: 'Базовая подготовка' },
    { value: 'hard', label: '🔴 Сложный', desc: 'Для опытных' }
  ];

  return (
    <form className="route-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="routeName">
          Название маршрута <span>*</span>
        </label>
        <input
          type="text"
          id="routeName"
          value={routeName}
          onChange={(e) => setRouteName(e.target.value)}
          placeholder="Например: Горный перевал Актру"
          autoFocus
        />
        {errors.routeName && <div className="error-message">{errors.routeName}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="description">Описание</label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Кратко опишите маршрут, что можно увидеть, особенности..."
          rows="3"
        />
      </div>

      <div className="form-group">
        <label>Сложность</label>
        <div className="difficulty-options">
          {difficultyOptions.map(opt => (
            <div
              key={opt.value}
              className={`difficulty-option ${opt.value} ${difficulty === opt.value ? 'active' : ''}`}
              onClick={() => setDifficulty(opt.value)}
            >
              <div>{opt.label}</div>
              <small style={{ fontSize: '0.65rem', opacity: 0.7 }}>{opt.desc}</small>
            </div>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="estimatedTime">Время в пути (часы)</label>
        <input
          type="number"
          id="estimatedTime"
          value={estimatedTime}
          onChange={(e) => setEstimatedTime(e.target.value)}
          placeholder="Например: 2.5"
          step="0.5"
          min="0.5"
          max="24"
        />
        {errors.estimatedTime && <div className="error-message">{errors.estimatedTime}</div>}
      </div>

      <div className="form-actions">
        <button type="button" className="cancel-btn" onClick={onCancel}>
          Отмена
        </button>
        <button type="submit" className="save-btn">
          Создать маршрут
        </button>
      </div>
    </form>
  );
};

export default RouteForm;