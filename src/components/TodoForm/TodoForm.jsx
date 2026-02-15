import { useState } from 'react';
import styles from './TodoForm.module.css';

const PRIORITIES = ['none', 'low', 'medium', 'high', 'urgent'];

export default function TodoForm({ onAdd, formRef }) {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState('none');
  const [dueDate, setDueDate] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [expanded, setExpanded] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd({
      text: trimmed,
      priority,
      dueDate: dueDate || null,
      tags,
    });
    setText('');
    setPriority('none');
    setDueDate('');
    setTags([]);
    setTagInput('');
    setExpanded(false);
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tag = tagInput.trim().toLowerCase();
      if (tag && !tags.includes(tag)) {
        setTags([...tags, tag]);
      }
      setTagInput('');
    }
    if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  };

  const removeTag = (tag) => setTags(tags.filter((t) => t !== tag));

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.mainRow}>
        <input
          ref={formRef}
          type="text"
          className={styles.textInput}
          placeholder="Add a new todo..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setExpanded(true)}
        />
        <button type="submit" className={styles.addBtn} disabled={!text.trim()}>
          Add
        </button>
      </div>

      {expanded && (
        <div className={styles.options}>
          <div className={styles.optionRow}>
            <label className={styles.label}>Priority</label>
            <div className={styles.priorityGroup}>
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`${styles.priorityBtn} ${styles[`priority_${p}`]} ${priority === p ? styles.priorityActive : ''}`}
                  onClick={() => setPriority(p)}
                >
                  {p === 'none' ? '—' : p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.optionRow}>
            <label className={styles.label}>Due Date</label>
            <input
              type="date"
              className={styles.dateInput}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className={styles.optionRow}>
            <label className={styles.label}>Tags</label>
            <div className={styles.tagInputWrapper}>
              {tags.map((tag) => (
                <span key={tag} className={styles.tag}>
                  {tag}
                  <button type="button" className={styles.tagRemove} onClick={() => removeTag(tag)}>✕</button>
                </span>
              ))}
              <input
                type="text"
                className={styles.tagInput}
                placeholder="Type and press Enter..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
