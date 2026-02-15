import { useState } from 'react';
import styles from './SubtaskList.module.css';

export default function SubtaskList({ subtasks, onAdd, onUpdate, onDelete }) {
  const [newText, setNewText] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    const text = newText.trim();
    if (!text) return;
    onAdd(text);
    setNewText('');
  };

  const completedCount = subtasks.filter((s) => s.completed).length;

  return (
    <div className={styles.wrapper}>
      {subtasks.length > 0 && (
        <div className={styles.progress}>
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{ width: `${(completedCount / subtasks.length) * 100}%` }}
            />
          </div>
          <span className={styles.progressText}>
            {completedCount}/{subtasks.length}
          </span>
        </div>
      )}

      <ul className={styles.list}>
        {subtasks.map((subtask) => (
          <li key={subtask.id} className={styles.item}>
            <input
              type="checkbox"
              checked={subtask.completed}
              onChange={() => onUpdate(subtask.id, { completed: !subtask.completed })}
              className={styles.checkbox}
            />
            <span className={`${styles.text} ${subtask.completed ? styles.completed : ''}`}>
              {subtask.text}
            </span>
            <button className={styles.deleteBtn} onClick={() => onDelete(subtask.id)}>
              ✕
            </button>
          </li>
        ))}
      </ul>

      <form className={styles.addForm} onSubmit={handleAdd}>
        <input
          type="text"
          className={styles.addInput}
          placeholder="Add subtask..."
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
        />
      </form>
    </div>
  );
}
