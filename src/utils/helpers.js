import { useState, useEffect } from 'react';

export const STORAGE_KEY = 'event360_state_v1';

const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('event360_sync_v1') : null;

export function usePersistedState(key, defaultValue) {
  const fullKey = `${STORAGE_KEY}_${key}`;
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(fullKey);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      const serialized = JSON.stringify(state);
      const prev = localStorage.getItem(fullKey);
      if (prev !== serialized) {
        localStorage.setItem(fullKey, serialized);
        if (syncChannel) {
          syncChannel.postMessage({ key: fullKey, value: state });
        }
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [fullKey, state]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === fullKey && e.newValue) {
        try {
          setState(JSON.parse(e.newValue));
        } catch {
          // Ignore parse errors
        }
      }
    };
    const onBroadcast = (e) => {
      if (e.data?.key === fullKey) {
        setState(e.data.value);
      }
    };
    window.addEventListener('storage', onStorage);
    if (syncChannel) syncChannel.addEventListener('message', onBroadcast);
    return () => {
      window.removeEventListener('storage', onStorage);
      if (syncChannel) syncChannel.removeEventListener('message', onBroadcast);
    };
  }, [fullKey]);

  return [state, setState];
}

export const getAchievementRate = (actual, target, reverse = false) => {
  if (target <= 0) return 0;
  if (reverse) {
    if (actual <= target) return 100;
    return Math.max(0, (target / actual) * 100);
  }
  return Math.min(100, (actual / target) * 100);
};

export const getCategory = (score) => {
  if (score >= 90) return { label: 'Excellent', color: 'text-teal-700 bg-teal-50 border-teal-200' };
  if (score >= 80) return { label: 'Very Good', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  if (score >= 70) return { label: 'Good', color: 'text-blue-700 bg-blue-50 border-blue-200' };
  if (score >= 60) return { label: 'Fair', color: 'text-amber-700 bg-amber-50 border-amber-200' };
  return { label: 'Needs Improvement', color: 'text-red-700 bg-red-50 border-red-200' };
};

export const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val);
