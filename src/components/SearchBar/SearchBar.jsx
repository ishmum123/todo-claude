import { useRef, useEffect } from 'react';
import styles from './SearchBar.module.css';

export default function SearchBar({ value, onChange, searchRef }) {
  const inputRef = searchRef || useRef(null);

  return (
    <div className={styles.wrapper}>
      <span className={styles.icon}>🔍</span>
      <input
        ref={inputRef}
        type="text"
        className={styles.input}
        placeholder="Search todos..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button className={styles.clear} onClick={() => onChange('')}>
          ✕
        </button>
      )}
    </div>
  );
}
