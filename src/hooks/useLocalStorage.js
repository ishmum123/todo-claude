import { useState, useCallback, useEffect } from 'react';
import { loadFromStorage, saveToStorage } from '../utils/storage';

export function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => loadFromStorage(key, defaultValue));

  useEffect(() => {
    saveToStorage(key, value);
  }, [key, value]);

  const update = useCallback((updater) => {
    setValue((prev) => typeof updater === 'function' ? updater(prev) : updater);
  }, []);

  return [value, update];
}
