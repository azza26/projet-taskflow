import React, { useState } from 'react';
import { taskApi } from '../api/taskApi.js';

const TaskForm = ({
  onTaskCreated
}) => {
  // Get today's date in YYYY-MM-DD format for date input default
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: getTodayDate()
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      setError('Le titre est requis');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await taskApi.createTask({
        ...formData,
        dueDate: formData.dueDate || undefined
      });
      
      // Sauvegarder la tâche dans localStorage
      const storedTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
      storedTasks.unshift(response.data); // Ajouter au début de la liste
      localStorage.setItem('tasks', JSON.stringify(storedTasks));
      
      onTaskCreated(response.data);
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: getTodayDate()
      });
    } catch (err) {
      setError('Erreur lors de la création de la tâche');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="task-form">
      <h2>Nouvelle Tâche</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="title"
          placeholder="Titre de la tâche *"
          value={formData.title}
          onChange={handleChange}
          required
        />
        <textarea
          name="description"
          placeholder="Description (optionnelle)"
          value={formData.description}
          onChange={handleChange}
          rows="3"
        />
        <div className="form-row">
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="low">Faible</option>
            <option value="medium">Moyenne</option>
            <option value="high">Haute</option>
          </select>
          <input
            type="date"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleChange}
          />
        </div>
        <button type="submit" disabled={loading} className="btn-submit btn-submit-large">
          {loading ? 'Création...' : 'Créer la tâche'}
        </button>
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  );
};

export default TaskForm;