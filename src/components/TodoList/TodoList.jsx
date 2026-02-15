import { useState, useMemo, useCallback, useRef } from 'react';
import TodoItem from '../TodoItem/TodoItem';
import styles from './TodoList.module.css';

const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3, none: 4 };

export default function TodoList({
  todos,
  search,
  filters,
  projects,
  onToggle,
  onUpdate,
  onDelete,
  onBulkDelete,
  onBulkComplete,
  onBulkMove,
  onReorder,
  onAddSubtask,
  onUpdateSubtask,
  onDeleteSubtask,
}) {
  const [selectedIds, setSelectedIds] = useState(new Set());
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);

  const filtered = useMemo(() => {
    let result = [...todos];

    // Search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.text.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    // Status filter
    if (filters.status === 'active') result = result.filter((t) => !t.completed);
    if (filters.status === 'completed') result = result.filter((t) => t.completed);

    // Priority filter
    if (filters.priority !== 'all') result = result.filter((t) => t.priority === filters.priority);

    // Tag filter
    if (filters.tag !== 'all') result = result.filter((t) => t.tags.includes(filters.tag));

    // Sort
    switch (filters.sort) {
      case 'created':
        result.sort((a, b) => b.createdAt - a.createdAt);
        break;
      case 'dueDate':
        result.sort((a, b) => {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        });
        break;
      case 'priority':
        result.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
        break;
      case 'alpha':
        result.sort((a, b) => a.text.localeCompare(b.text));
        break;
      default: // manual
        result.sort((a, b) => b.order - a.order);
    }

    return result;
  }, [todos, search, filters]);

  const toggleSelect = useCallback((id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((t) => t.id)));
    }
  };

  const handleBulkDelete = () => {
    onBulkDelete([...selectedIds]);
    setSelectedIds(new Set());
  };

  const handleBulkComplete = () => {
    onBulkComplete([...selectedIds]);
    setSelectedIds(new Set());
  };

  const [bulkMoveTarget, setBulkMoveTarget] = useState('');
  const handleBulkMove = () => {
    if (!bulkMoveTarget) return;
    onBulkMove([...selectedIds], bulkMoveTarget);
    setSelectedIds(new Set());
    setBulkMoveTarget('');
  };

  // Drag & drop
  const handleDragStart = (e, index) => {
    dragItem.current = index;
    e.dataTransfer.effectAllowed = 'move';
    e.currentTarget.style.opacity = '0.5';
  };

  const handleDragEnter = (e, index) => {
    dragOverItem.current = index;
    e.currentTarget.classList.add(styles.dragOver);
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove(styles.dragOver);
  };

  const handleDragEnd = (e) => {
    e.currentTarget.style.opacity = '1';
    document.querySelectorAll(`.${styles.dragOver}`).forEach((el) => el.classList.remove(styles.dragOver));

    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
      const reordered = [...filtered];
      const [moved] = reordered.splice(dragItem.current, 1);
      reordered.splice(dragOverItem.current, 0, moved);
      onReorder(reordered.map((t) => t.id));
    }

    dragItem.current = null;
    dragOverItem.current = null;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  if (filtered.length === 0) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>📝</div>
        <p className={styles.emptyText}>
          {search ? 'No matching todos found' : 'No todos yet. Add one above!'}
        </p>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      {selectedIds.size > 0 && (
        <div className={styles.bulkBar}>
          <span className={styles.bulkCount}>{selectedIds.size} selected</span>
          <button className={styles.bulkBtn} onClick={selectAll}>
            {selectedIds.size === filtered.length ? 'Deselect All' : 'Select All'}
          </button>
          <button className={`${styles.bulkBtn} ${styles.bulkComplete}`} onClick={handleBulkComplete}>
            Complete
          </button>
          <select
            className={styles.bulkMoveSelect}
            value={bulkMoveTarget}
            onChange={(e) => setBulkMoveTarget(e.target.value)}
          >
            <option value="">Move to...</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          {bulkMoveTarget && (
            <button className={styles.bulkBtn} onClick={handleBulkMove}>Move</button>
          )}
          <button className={`${styles.bulkBtn} ${styles.bulkDelete}`} onClick={handleBulkDelete}>
            Delete
          </button>
        </div>
      )}

      <div className={styles.list}>
        {filtered.map((todo, index) => (
          <div
            key={todo.id}
            draggable={filters.sort === 'manual'}
            onDragStart={(e) => handleDragStart(e, index)}
            onDragEnter={(e) => handleDragEnter(e, index)}
            onDragLeave={handleDragLeave}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
          >
            <TodoItem
              todo={todo}
              selected={selectedIds.has(todo.id)}
              onSelect={toggleSelect}
              onToggle={onToggle}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onAddSubtask={onAddSubtask}
              onUpdateSubtask={onUpdateSubtask}
              onDeleteSubtask={onDeleteSubtask}
              dragHandleProps={filters.sort === 'manual' ? {} : { style: { display: 'none' } }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
