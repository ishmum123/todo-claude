import { useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useLocalStorage } from './useLocalStorage';

const DEFAULT_PROJECT = { id: 'inbox', name: 'Inbox', color: '#007aff', createdAt: Date.now() };

export function useTodos() {
  const [projects, setProjects] = useLocalStorage('projects', [DEFAULT_PROJECT]);
  const [todos, setTodos] = useLocalStorage('todos', []);
  const [activeProjectId, setActiveProjectId] = useLocalStorage('activeProject', 'inbox');

  // --- Projects ---
  const addProject = useCallback((name, color = '#007aff') => {
    const project = { id: uuidv4(), name, color, createdAt: Date.now() };
    setProjects((prev) => [...prev, project]);
    return project;
  }, [setProjects]);

  const updateProject = useCallback((id, updates) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  }, [setProjects]);

  const deleteProject = useCallback((id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setTodos((prev) => prev.filter((t) => t.projectId !== id));
    setActiveProjectId((prev) => (prev === id ? 'inbox' : prev));
  }, [setProjects, setTodos, setActiveProjectId]);

  // --- Todos ---
  const addTodo = useCallback((data) => {
    const todo = {
      id: uuidv4(),
      projectId: data.projectId || activeProjectId,
      text: data.text,
      completed: false,
      priority: data.priority || 'none',
      tags: data.tags || [],
      dueDate: data.dueDate || null,
      subtasks: [],
      createdAt: Date.now(),
      order: Date.now(),
    };
    setTodos((prev) => [todo, ...prev]);
    return todo;
  }, [activeProjectId, setTodos]);

  const updateTodo = useCallback((id, updates) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  }, [setTodos]);

  const deleteTodo = useCallback((id) => {
    let deleted = null;
    setTodos((prev) => {
      deleted = prev.find((t) => t.id === id);
      return prev.filter((t) => t.id !== id);
    });
    return deleted;
  }, [setTodos]);

  const toggleTodo = useCallback((id) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }, [setTodos]);

  const bulkDelete = useCallback((ids) => {
    const idSet = new Set(ids);
    let deleted = [];
    setTodos((prev) => {
      deleted = prev.filter((t) => idSet.has(t.id));
      return prev.filter((t) => !idSet.has(t.id));
    });
    return deleted;
  }, [setTodos]);

  const bulkComplete = useCallback((ids) => {
    const idSet = new Set(ids);
    setTodos((prev) => prev.map((t) => (idSet.has(t.id) ? { ...t, completed: true } : t)));
  }, [setTodos]);

  const bulkMove = useCallback((ids, projectId) => {
    const idSet = new Set(ids);
    setTodos((prev) => prev.map((t) => (idSet.has(t.id) ? { ...t, projectId } : t)));
  }, [setTodos]);

  const restoreTodos = useCallback((todosToRestore) => {
    setTodos((prev) => [...todosToRestore, ...prev]);
  }, [setTodos]);

  const reorderTodos = useCallback((reorderedIds) => {
    setTodos((prev) => {
      const map = new Map(prev.map((t) => [t.id, t]));
      const now = Date.now();
      return prev.map((t) => {
        const idx = reorderedIds.indexOf(t.id);
        if (idx !== -1) {
          return { ...t, order: now - idx };
        }
        return t;
      });
    });
  }, [setTodos]);

  // --- Subtasks ---
  const addSubtask = useCallback((todoId, text) => {
    const subtask = { id: uuidv4(), text, completed: false };
    setTodos((prev) =>
      prev.map((t) =>
        t.id === todoId ? { ...t, subtasks: [...t.subtasks, subtask] } : t
      )
    );
    return subtask;
  }, [setTodos]);

  const updateSubtask = useCallback((todoId, subtaskId, updates) => {
    setTodos((prev) =>
      prev.map((t) =>
        t.id === todoId
          ? {
              ...t,
              subtasks: t.subtasks.map((s) =>
                s.id === subtaskId ? { ...s, ...updates } : s
              ),
            }
          : t
      )
    );
  }, [setTodos]);

  const deleteSubtask = useCallback((todoId, subtaskId) => {
    setTodos((prev) =>
      prev.map((t) =>
        t.id === todoId
          ? { ...t, subtasks: t.subtasks.filter((s) => s.id !== subtaskId) }
          : t
      )
    );
  }, [setTodos]);

  // --- Derived data ---
  const projectTodos = useMemo(
    () => todos.filter((t) => t.projectId === activeProjectId),
    [todos, activeProjectId]
  );

  const allTags = useMemo(() => {
    const tags = new Set();
    todos.forEach((t) => t.tags.forEach((tag) => tags.add(tag)));
    return [...tags].sort();
  }, [todos]);

  const getProjectStats = useCallback(
    (projectId) => {
      const pts = todos.filter((t) => t.projectId === projectId);
      const total = pts.length;
      const completed = pts.filter((t) => t.completed).length;
      return { total, completed, percentage: total === 0 ? 0 : Math.round((completed / total) * 100) };
    },
    [todos]
  );

  return {
    projects,
    todos,
    projectTodos,
    activeProjectId,
    setActiveProjectId,
    allTags,
    addProject,
    updateProject,
    deleteProject,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    bulkDelete,
    bulkComplete,
    bulkMove,
    restoreTodos,
    reorderTodos,
    addSubtask,
    updateSubtask,
    deleteSubtask,
    getProjectStats,
  };
}
