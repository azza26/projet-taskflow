import React from 'react';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = ({ user }) => {
  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Bienvenue, {user?.username} !</h1>
        <p>Gérez vos tâches efficacement</p>
      </div>

      <div className="dashboard-actions">
        <Link to="/tasks/new" className="action-card">
          <div className="action-icon">➕</div>
          <h3>Nouvelle Tâche</h3>
          <p>Créer une nouvelle tâche</p>
        </Link>

        <Link to="/tasks" className="action-card">
          <div className="action-icon">📋</div>
          <h3>Mes Tâches</h3>
          <p>Voir toutes mes tâches</p>
        </Link>

        <div className="action-card">
          <div className="action-icon">📊</div>
          <h3>Statistiques</h3>
          <p>Bientôt disponible</p>
        </div>
      </div>

      <div className="quick-stats">
        <h2>Démarrage Rapide</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h4>📝</h4>
            <p>Créez votre première tâche</p>
            <Link to="/tasks/new" className="stat-link">
              Commencer
            </Link>
          </div>
          <div className="stat-card">
            <h4>🎯</h4>
            <p>Organisez vos priorités</p>
          </div>
          <div className="stat-card">
            <h4>✅</h4>
            <p>Suivez votre progression</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;