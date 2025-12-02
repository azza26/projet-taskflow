import React from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ user, onLogout }) => {
  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/">📝 Taskflow</Link>
      </div>
      
      <div className="nav-links">
        {user ? (
          <>
            <Link to="/">Dashboard</Link>
            <Link to="/tasks">Mes Tâches</Link>
            <Link to="/tasks/new">Nouvelle Tâche</Link>
            <span className="user-welcome">Bonjour, {user.username}</span>
            <button onClick={onLogout} className="logout-btn">
              Déconnexion
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Connexion</Link>
            <Link to="/register">Inscription</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;