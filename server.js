// TEMPORAIRE : Contourner l'authentification
const fetchTasks = async () => {
  try {
    const response = await fetch('http://localhost:5002/api/tasks');
    return await response.json();
  } catch (error) {
    console.error('Erreur:', error);
    // Retourner des données de test en cas d'erreur
    return [
      { _id: '1', title: 'Tâche de test', completed: false }
    ];
  }
};