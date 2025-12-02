import React, { useState, useEffect } from 'react';
import { taskApi } from '../api/taskApi.js';
import TaskForm from './TaskForm.js';
import './TaskList.css';

const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');

  const fetchTasks = async (extraParams = {}) => {
    try {
      setLoading(true);
      
      // Récupérer depuis l'API avec les paramètres de tri
      const params = {
        sortBy,
        order,
        ...extraParams
      };

      const response = await taskApi.getTasks(params);
      
      // Sauvegarder en localStorage pour la synchronisation
      localStorage.setItem('tasks', JSON.stringify(response.data));
      
      setTasks(response.data);
    } catch (err) {
      setError('Erreur lors du chargement des tâches');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, order]);

  const handleTaskCreated = (newTask) => {
    // Refetch so new task list respects active filters/sort
    fetchTasks();
  };

  const toggleTaskComplete = async (taskId, completed) => {
    try {
      const response = await taskApi.updateTask(taskId, { completed: !completed });
      
      // Mettre à jour le localStorage
      const storedTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
      const updatedTasks = storedTasks.map(task => 
        task._id === taskId ? response.data : task
      );
      localStorage.setItem('tasks', JSON.stringify(updatedTasks));
      
      // Mettre à jour l'état local
      setTasks(prevTasks => 
        prevTasks.map(task => 
          task._id === taskId ? response.data : task
        )
      );
    } catch (err) {
      console.error('Erreur:', err);
    }
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm('Supprimer cette tâche ?')) return;
    
    try {
      await taskApi.deleteTask(taskId);
      
      // Mettre à jour le localStorage
      const storedTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
      const updatedTasks = storedTasks.filter(task => task._id !== taskId);
      localStorage.setItem('tasks', JSON.stringify(updatedTasks));
      
      // Mettre à jour l'état local
      setTasks(prevTasks => prevTasks.filter(task => task._id !== taskId));
    } catch (err) {
      console.error('Erreur:', err);
    }
  };

  const deleteAllTasks = async () => {
    if (!window.confirm('⚠️ Êtes-vous sûr ? Cela supprimera TOUTES les tâches définitivement !')) return;
    
    try {
      setLoading(true);
      // Delete each task via API
      for (const task of tasks) {
        try {
          await taskApi.deleteTask(task._id);
        } catch (err) {
          console.error('Erreur suppression tâche:', err);
        }
      }
      
      // Clear localStorage and state
      localStorage.setItem('tasks', JSON.stringify([]));
      setTasks([]);
      setLoading(false);
    } catch (err) {
      console.error('Erreur:', err);
      setLoading(false);
    }
  };

  if (loading && tasks.length === 0) return <div className="loading">Chargement des tâches...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="task-list-container">

      <TaskForm onTaskCreated={handleTaskCreated} />
      
      <div className="tasks">
        <div className="tasks-header">
          <h2>Mes Tâches ({tasks.length})</h2>
          
          <div className="task-filters">
            <label>
              Trier par:
              <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="createdAt">Création</option>
                <option value="dueDate">Date d'échéance</option>
                <option value="priority">Priorité</option>
                <option value="title">Titre</option>
              </select>
            </label>

            <label>
              Ordre:
              <select value={order} onChange={e => setOrder(e.target.value)}>
                <option value="desc">Desc</option>
                <option value="asc">Asc</option>
              </select>
            </label>
          </div>
        </div>
        
        {tasks.length === 0 ? (
          <div className="no-tasks">
            <p>📝 Aucune tâche pour le moment</p>
            <p>Créez votre première tâche en utilisant le formulaire ci-dessus !</p>
          </div>
        ) : (
          <div className="tasks-grid">
            {tasks.map(task => (
              <div key={task._id} className={`task-card ${task.completed ? 'completed' : ''}`}>
                <div className="task-header">
                  <h3 className="task-title">{task.title}</h3>
                  <div className="task-actions">
                    <button 
                      onClick={() => toggleTaskComplete(task._id, task.completed)}
                      className={`complete-btn ${task.completed ? 'completed' : ''}`}
                      title={task.completed ? 'Marquer comme non terminée' : 'Marquer comme terminée'}
                    >
                      {task.completed ? '✓' : '○'}
                    </button>
                    <button 
                      onClick={() => deleteTask(task._id)}
                      className="delete-btn"
                      title="Supprimer la tâche"
                    >
                      ×
                    </button>
                  </div>
                </div>
                
                {task.description && (
                  <p className="task-description">{task.description}</p>
                )}
                
                <div className="task-meta">
                  <span className={`priority priority-${task.priority}`}>
                    {task.priority === 'high' && '🚀 Haute'}
                    {task.priority === 'medium' && '⚡ Moyenne'}
                    {task.priority === 'low' && '🐢 Faible'}
                  </span>
                  
                  {task.dueDate && (
                    <span className="due-date">
                      📅 {new Date(task.dueDate).toLocaleDateString('fr-FR')}
                    </span>
                  )}
                </div>
                
                <div className="task-status">
                  <span className={`status-badge ${task.completed ? 'status-completed' : 'status-pending'}`}>
                    {task.completed ? '✅ Terminée' : '⏳ En cours'}
                  </span>
                </div>
                
                <div className="task-date">
                  <small>
                    Créée le {new Date(task.createdAt).toLocaleDateString('fr-FR')}
                  </small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="delete-all-footer">
        {tasks.length > 0 && (
          <button 
            onClick={deleteAllTasks} 
            className="btn-delete-all"
            disabled={loading}
          >
            🗑️ Supprimer tout
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskList;
