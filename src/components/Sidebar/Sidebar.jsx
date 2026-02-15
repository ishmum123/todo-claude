import { useState } from 'react';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import styles from './Sidebar.module.css';

const PROJECT_COLORS = ['#007aff', '#34c759', '#ff9500', '#ff3b30', '#af52de', '#5856d6', '#ff2d55', '#00c7be'];

export default function Sidebar({
  projects,
  activeProjectId,
  onSelectProject,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  getProjectStats,
  theme,
  onThemeToggle,
  isOpen,
  onClose,
}) {
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#007aff');
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    onAddProject(name, newColor);
    setNewName('');
    setNewColor('#007aff');
    setShowAdd(false);
  };

  const startEdit = (project) => {
    setEditingId(project.id);
    setEditName(project.name);
  };

  const saveEdit = (id) => {
    const name = editName.trim();
    if (name) onUpdateProject(id, { name });
    setEditingId(null);
  };

  return (
    <>
      {isOpen && <div className={styles.overlay} onClick={onClose} />}
      <aside className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
        <div className={styles.header}>
          <h1 className={styles.title}>Todo App</h1>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <nav className={styles.nav}>
          {projects.map((project) => {
            const stats = getProjectStats(project.id);
            const isActive = project.id === activeProjectId;

            return (
              <div
                key={project.id}
                className={`${styles.projectItem} ${isActive ? styles.active : ''}`}
                onClick={() => { onSelectProject(project.id); onClose(); }}
              >
                <span className={styles.projectColor} style={{ background: project.color }} />

                {editingId === project.id ? (
                  <input
                    className={styles.editInput}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onBlur={() => saveEdit(project.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit(project.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    autoFocus
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span className={styles.projectName}>{project.name}</span>
                )}

                <span className={styles.count}>{stats.total}</span>

                {project.id !== 'inbox' && (
                  <div className={styles.projectActions}>
                    <button
                      className={styles.projectActionBtn}
                      onClick={(e) => { e.stopPropagation(); startEdit(project); }}
                    >
                      ✎
                    </button>
                    <button
                      className={`${styles.projectActionBtn} ${styles.deleteProjectBtn}`}
                      onClick={(e) => { e.stopPropagation(); onDeleteProject(project.id); }}
                    >
                      🗑
                    </button>
                  </div>
                )}

                {stats.total > 0 && (
                  <div className={styles.progressBar}>
                    <div
                      className={styles.progressFill}
                      style={{ width: `${stats.percentage}%`, background: project.color }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {showAdd ? (
          <form className={styles.addForm} onSubmit={handleAdd}>
            <input
              type="text"
              className={styles.addInput}
              placeholder="Project name..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              autoFocus
            />
            <div className={styles.colorPicker}>
              {PROJECT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`${styles.colorDot} ${newColor === c ? styles.colorActive : ''}`}
                  style={{ background: c }}
                  onClick={() => setNewColor(c)}
                />
              ))}
            </div>
            <div className={styles.addFormActions}>
              <button type="submit" className={styles.addConfirmBtn}>Add</button>
              <button type="button" className={styles.addCancelBtn} onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </form>
        ) : (
          <button className={styles.addProjectBtn} onClick={() => setShowAdd(true)}>
            + New Project
          </button>
        )}

        <div className={styles.footer}>
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />
          <div className={styles.shortcuts}>
            <span className={styles.shortcutHint}>
              <kbd>N</kbd> New &nbsp; <kbd>/</kbd> Search &nbsp; <kbd>?</kbd> Help
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
