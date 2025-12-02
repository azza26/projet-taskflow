import express from 'express';
import Task from '../models/Task.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// GET toutes les tâches de l'utilisateur
router.get('/', auth, async (req, res) => {
  try {
    const {
      completed,
      priority,
      dueBefore,
      dueAfter,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    const filter = { user: req.userId };

    if (typeof completed !== 'undefined' && (completed === 'true' || completed === 'false')) {
      filter.completed = completed === 'true';
    }

    if (priority) {
      filter.priority = priority;
    }

    if (dueBefore || dueAfter) {
      filter.dueDate = {};
      if (dueBefore) {
        const before = new Date(dueBefore);
        if (!isNaN(before)) filter.dueDate.$lte = before;
      }
      if (dueAfter) {
        const after = new Date(dueAfter);
        if (!isNaN(after)) filter.dueDate.$gte = after;
      }
      // If object stayed empty (invalid dates), delete it
      if (Object.keys(filter.dueDate).length === 0) delete filter.dueDate;
    }

    const allowedSortFields = ['createdAt', 'dueDate', 'priority', 'title'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortOrder = order === 'asc' ? 1 : -1;
    
    // Special handling for priority sorting (low=1, medium=2, high=3)
    let sortObj = {};
    if (sortField === 'priority') {
      // Use aggregation to sort by priority order
      const priorityOrder = { 'low': 1, 'medium': 2, 'high': 3 };
      const tasks = await Task.find(filter)
        .lean()
        .then(docs => 
          docs.sort((a, b) => {
            const aVal = priorityOrder[a.priority] || 0;
            const bVal = priorityOrder[b.priority] || 0;
            return sortOrder === 1 ? aVal - bVal : bVal - aVal;
          })
        );
      res.json(tasks);
      return;
    } else if (sortField === 'dueDate') {
      // Special handling for dueDate (put tasks without date at the end)
      const tasks = await Task.find(filter)
        .lean()
        .then(docs => 
          docs.sort((a, b) => {
            // Tasks without dueDate go to the end
            if (!a.dueDate && !b.dueDate) return 0;
            if (!a.dueDate) return sortOrder === 1 ? 1 : -1;
            if (!b.dueDate) return sortOrder === 1 ? -1 : 1;
            
            // Both have dates, sort by date
            const aTime = new Date(a.dueDate).getTime();
            const bTime = new Date(b.dueDate).getTime();
            return sortOrder === 1 ? aTime - bTime : bTime - aTime;
          })
        );
      res.json(tasks);
      return;
    } else {
      sortObj = { [sortField]: sortOrder };
    }

    const tasks = await Task.find(filter).sort(sortObj);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST nouvelle tâche
router.post('/', auth, async (req, res) => {
  try {
    const task = new Task({
      ...req.body,
      user: req.userId
    });
    const savedTask = await task.save();
    res.status(201).json(savedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT modifier une tâche
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true }
    );
    
    if (!task) {
      return res.status(404).json({ message: 'Tâche non trouvée' });
    }
    
    res.json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE supprimer une tâche
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    
    if (!task) {
      return res.status(404).json({ message: 'Tâche non trouvée' });
    }
    
    res.json({ message: 'Tâche supprimée avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;