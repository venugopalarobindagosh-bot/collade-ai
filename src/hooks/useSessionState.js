import { useState, useEffect, useRef } from 'react';

export function useSessionState(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const item = sessionStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const timeoutRef = useRef(null);

  useEffect(() => {
    // Debounce saves to avoid lagging the UI during AI streaming
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      try {
        if (state === null || state === undefined) {
          sessionStorage.removeItem(key);
        } else {
          sessionStorage.setItem(key, JSON.stringify(state));
        }
      } catch (error) {
        console.warn(`Could not save to sessionStorage for key "${key}":`, error);
      }
    }, 150);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [key, state]);

  return [state, setState];
}