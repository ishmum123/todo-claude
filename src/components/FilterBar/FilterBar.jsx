import styles from './FilterBar.module.css';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Done' },
];

const PRIORITY_OPTIONS = [
  { value: 'all', label: 'Any Priority' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
  { value: 'none', label: 'None' },
];

const SORT_OPTIONS = [
  { value: 'manual', label: 'Manual' },
  { value: 'created', label: 'Date Created' },
  { value: 'dueDate', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'alpha', label: 'Alphabetical' },
];

export default function FilterBar({ filters, onFilterChange, allTags }) {
  return (
    <div className={styles.bar}>
      <div className={styles.statusTabs}>
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={`${styles.statusTab} ${filters.status === opt.value ? styles.active : ''}`}
            onClick={() => onFilterChange({ ...filters, status: opt.value })}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className={styles.selects}>
        <select
          className={styles.select}
          value={filters.priority}
          onChange={(e) => onFilterChange({ ...filters, priority: e.target.value })}
        >
          {PRIORITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <select
          className={styles.select}
          value={filters.tag}
          onChange={(e) => onFilterChange({ ...filters, tag: e.target.value })}
        >
          <option value="all">Any Tag</option>
          {allTags.map((tag) => (
            <option key={tag} value={tag}>{tag}</option>
          ))}
        </select>

        <select
          className={styles.select}
          value={filters.sort}
          onChange={(e) => onFilterChange({ ...filters, sort: e.target.value })}
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>Sort: {opt.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
