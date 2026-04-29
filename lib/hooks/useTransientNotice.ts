"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useTransientNotice(defaultDurationMs = 1600) {
  const [notice, setNotice] = useState<string | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const clear = useCallback(() => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setNotice(null);
  }, []);

  const showNotice = useCallback(
    (message: string, durationMs?: number) => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      setNotice(message);
      timeoutRef.current = window.setTimeout(() => {
        setNotice(null);
        timeoutRef.current = null;
      }, durationMs ?? defaultDurationMs);
    },
    [defaultDurationMs]
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return { notice, showNotice, clearNotice: clear };
}

