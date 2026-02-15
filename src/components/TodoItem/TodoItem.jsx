import { useState, useRef, useEffect } from 'react';
import SubtaskList from '../SubtaskList/SubtaskList';
import styles from './TodoItem.module.css';

const PRIORITY_LABELS = { none: '', low: 'Low', medium: 'Med', high: 'High', urgent: 'Urgent' };

export default function TodoItem({
  todo,
  selected,
  onSelect,
  onToggle,
  onUpdate,
  onDelete,
  onAddSubtask,
  onUpdateSubtask,
  onDeleteSubtask,
  dragHandleProps,
}) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const [showSubtasks, setShowSubtasks] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const handleEditSave = () => {
    const trimmed = editText.trim();
    if (trimmed && trimmed !== todo.text) {
      onUpdate(todo.id, { text: trimmed });
    }
    setEditing(false);
    setEditText(todo.text);
  };

  const handleEditKeyDown = (e) => {
    if (e.key === 'Enter') handleEditSave();
    if (e.key === 'Escape') {
      setEditing(false);
      setEditText(todo.text);
    }
  };

  const isOverdue = todo.dueDate && !todo.completed && new Date(todo.dueDate) < new Date(new Date().toDateString());

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date(new Date().toDateString());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (d.getTime() === today.getTime()) return 'Today';
    if (d.getTime() === tomorrow.getTime()) return 'Tomorrow';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const subtaskCount = todo.subtasks.length;
  const subtaskDone = todo.subtasks.filter((s) => s.completed).length;

  return (
    <div className={`${styles.item} ${todo.completed ? styles.completed : ''} ${selected ? styles.selected : ''}`}>
      <div className={styles.mainRow}>
        <input
          type="checkbox"
          className={styles.selectBox}
          checked={selected}
          onChange={() => onSelect(todo.id)}
        />

        <span className={styles.dragHandle} {...dragHandleProps}>⠿</span>

        <button
          className={`${styles.checkBtn} ${todo.completed ? styles.checked : ''}`}
          onClick={() => onToggle(todo.id)}
        >
          {todo.completed && '✓'}
        </button>

        <div className={styles.content}>
          {editing ? (
            <input
              ref={inputRef}
              type="text"
              className={styles.editInput}
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onBlur={handleEditSave}
              onKeyDown={handleEditKeyDown}
            />
          ) : (
            <span
              className={styles.text}
              onDoubleClick={() => { setEditText(todo.text); setEditing(true); }}
            >
              {todo.text}
            </span>
          )}

          <div className={styles.meta}>
            {todo.priority !== 'none' && (
              <span className={`${styles.priority} ${styles[`priority_${todo.priority}`]}`}>
                {PRIORITY_LABELS[todo.priority]}
              </span>
            )}
            {todo.dueDate && (
              <span className={`${styles.dueDate} ${isOverdue ? styles.overdue : ''}`}>
                📅 {formatDate(todo.dueDate)}
              </span>
            )}
            {todo.tags.map((tag) => (
              <span key={tag} className={styles.tag}>{tag}</span>
            ))}
            {subtaskCount > 0 && (
              <button className={styles.subtaskBadge} onClick={() => setShowSubtasks(!showSubtasks)}>
                ☑ {subtaskDone}/{subtaskCount}
              </button>
            )}
          </div>
        </div>

        <div className={styles.actions}>
          {subtaskCount === 0 && (
            <button
              className={styles.actionBtn}
              onClick={() => setShowSubtasks(!showSubtasks)}
              title="Add subtasks"
            >
              ☑
            </button>
          )}
          <button
            className={styles.actionBtn}
            onClick={() => { setEditText(todo.text); setEditing(true); }}
            title="Edit"
          >
            ✎
          </button>
          <button
            className={`${styles.actionBtn} ${styles.deleteBtn}`}
            onClick={() => onDelete(todo.id)}
            title="Delete"
          >
            🗑
          </button>
        </div>
      </div>

      {showSubtasks && (
        <SubtaskList
          subtasks={todo.subtasks}
          onAdd={(text) => onAddSubtask(todo.id, text)}
          onUpdate={(subtaskId, updates) => onUpdateSubtask(todo.id, subtaskId, updates)}
          onDelete={(subtaskId) => onDeleteSubtask(todo.id, subtaskId)}
        />
      )}
    </div>
  );
}
