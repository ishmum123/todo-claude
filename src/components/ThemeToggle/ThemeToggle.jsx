import styles from './ThemeToggle.module.css';

export default function ThemeToggle({ theme, onToggle }) {
  const icon = theme === 'light' ? '☀️' : theme === 'dark' ? '🌙' : '💻';
  const label = theme === 'light' ? 'Light' : theme === 'dark' ? 'Dark' : 'System';

  return (
    <button className={styles.toggle} onClick={onToggle} title={`Theme: ${label}`}>
      <span className={styles.icon}>{icon}</span>
      <span className={styles.label}>{label}</span>
    </button>
  );
}
