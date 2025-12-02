import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import Login from './components/Login.js';
import Register from './components/Register.js';
import TaskList from './components/TaskList.js';
import './styles/App.css';

const AppContent = () => {
  const { user, logout, loading } = useAuth();

  if (loading) {
    return <div className="loading">Chargement...</div>;
  }

  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-forms">
          <Login />
          <Register />
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>TaskFlow</h1>
        <div className="user-info">
          <span>Bonjour, {user.username}</span>
          <button onClick={logout} className="logout-btn">
            Déconnexion
          </button>
        </div>
      </header>
      <main>
        <TaskList />
      </main>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;