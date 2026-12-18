import { useCallback, useState } from 'react';

interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

export function useUndoRedo<T>(initialValue: T, maxHistory = 40) {
  const [history, setHistory] = useState<HistoryState<T>>({
    past: [],
    present: initialValue,
    future: [],
  });

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setHistory((curr) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(curr.present) : next;
        if (resolved === curr.present) return curr;
        const past = [...curr.past, curr.present].slice(-maxHistory);
        return { past, present: resolved, future: [] };
      });
    },
    [maxHistory]
  );

  const undo = useCallback(() => {
    setHistory((curr) => {
      if (curr.past.length === 0) return curr;
      const previous = curr.past[curr.past.length - 1];
      return {
        past: curr.past.slice(0, -1),
        present: previous,
        future: [curr.present, ...curr.future].slice(0, maxHistory),
      };
    });
  }, [maxHistory]);

  const redo = useCallback(() => {
    setHistory((curr) => {
      if (curr.future.length === 0) return curr;
      const next = curr.future[0];
      return {
        past: [...curr.past, curr.present].slice(-maxHistory),
        present: next,
        future: curr.future.slice(1),
      };
    });
  }, [maxHistory]);

  const reset = useCallback((value: T) => {
    setHistory({ past: [], present: value, future: [] });
  }, []);

  return {
    state: history.present,
    set,
    undo,
    redo,
    reset,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
