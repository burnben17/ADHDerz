import { useCallback, useEffect } from 'react';

export function useNotifyPermission() {
  useEffect(() => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }, []);
}

export function useNotify() {
  return useCallback((title, options) => {
    if (typeof Notification === 'undefined') return;
    if (Notification.permission === 'granted') {
      try {
        new Notification(title, options);
      } catch {
        // חלק מהדפדפנים (בעיקר מובייל) לא תומכים ב-constructor הישיר; מתעלמים בשקט
      }
    }
  }, []);
}
