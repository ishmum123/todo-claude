import { useState, useCallback, useEffect, useRef } from 'react';
import { useTodos } from './hooks/useTodos';
import { useTheme } from './hooks/useTheme';
import Sidebar from './components/Sidebar/Sidebar';
import TodoForm from './components/TodoForm/TodoForm';
import TodoList from './components/TodoList/TodoList';
import SearchBar from './components/SearchBar/SearchBar';
import FilterBar from './components/FilterBar/FilterBar';
import Toast from './components/Toast/Toast';
import styles from './App.module.css';

const DEFAULT_FILTERS = { status: 'all', priority: 'all', tag: 'all', sort: 'manual' };

export default function App() {
  const {
    projects,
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
  } = useTodos();

  const { theme, cycleTheme } = useTheme();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [toast, setToast] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const searchRef = useRef(null);
  const formRef = useRef(null);

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0];
  const stats = getProjectStats(activeProjectId);

  const handleDelete = useCallback((id) => {
    const deleted = deleteTodo(id);
    if (deleted) {
      setToast({
        message: 'Todo deleted',
        onUndo: () => { restoreTodos([deleted]); setToast(null); },
      });
    }
  }, [deleteTodo, restoreTodos]);

  const handleBulkDelete = useCallback((ids) => {
    const deleted = bulkDelete(ids);
    if (deleted.length > 0) {
      setToast({
        message: `${deleted.length} todo${deleted.length > 1 ? 's' : ''} deleted`,
        onUndo: () => { restoreTodos(deleted); setToast(null); },
      });
    }
  }, [bulkDelete, restoreTodos]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      // Don't trigger if typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

      switch (e.key) {
        case 'n':
          e.preventDefault();
          formRef.current?.focus();
          break;
        case '/':
          e.preventDefault();
          searchRef.current?.focus();
          break;
        case 'Escape':
          setSearch('');
          setSidebarOpen(false);
          document.activeElement?.blur();
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className={styles.app}>
      <Sidebar
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProject={setActiveProjectId}
        onAddProject={addProject}
        onUpdateProject={updateProject}
        onDeleteProject={deleteProject}
        getProjectStats={getProjectStats}
        theme={theme}
        onThemeToggle={cycleTheme}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className={styles.main}>
        <header className={styles.header}>
          <button className={styles.menuBtn} onClick={() => setSidebarOpen(true)}>
            ☰
          </button>
          <div className={styles.headerInfo}>
            <h2 className={styles.projectTitle}>
              <span className={styles.projectDot} style={{ background: activeProject?.color }} />
              {activeProject?.name || 'Inbox'}
            </h2>
            {stats.total > 0 && (
              <span className={styles.stats}>
                {stats.completed}/{stats.total} done ({stats.percentage}%)
              </span>
            )}
          </div>
          <div className={styles.headerSearch}>
            <SearchBar value={search} onChange={setSearch} searchRef={searchRef} />
          </div>
        </header>

        <div className={styles.content}>
          <TodoForm onAdd={addTodo} formRef={formRef} />

          <FilterBar
            filters={filters}
            onFilterChange={setFilters}
            allTags={allTags}
          />

          <TodoList
            todos={projectTodos}
            search={search}
            filters={filters}
            projects={projects}
            onToggle={toggleTodo}
            onUpdate={updateTodo}
            onDelete={handleDelete}
            onBulkDelete={handleBulkDelete}
            onBulkComplete={bulkComplete}
            onBulkMove={bulkMove}
            onReorder={reorderTodos}
            onAddSubtask={addSubtask}
            onUpdateSubtask={updateSubtask}
            onDeleteSubtask={deleteSubtask}
          />
        </div>
      </main>

      {toast && (
        <Toast
          message={toast.message}
          onUndo={toast.onUndo}
          onDismiss={() => setToast(null)}
        />
      )}
    </div>
  );
}
