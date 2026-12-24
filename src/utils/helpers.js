import { useState, useEffect, useRef, useCallback } from 'react';

export const STORAGE_KEY = 'event360_state_v1';

const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('event360_sync_v1') : null;

export function useLocalState(key, defaultValue) {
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

export function usePersistedState(key, defaultValue, options = {}) {
  const { syncOnFocus = false, pollIntervalMs = 0 } = options;
  const fullKey = `${STORAGE_KEY}_${key}`;
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(fullKey);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const saveTimerRef = useRef(null);
  const pendingPushRef = useRef(false);
  const isLocalWriteRef = useRef(false);
  const lastSerializedRef = useRef('');
  const latestStateRef = useRef(state);
  const lastSyncErrorRef = useRef(null);
  latestStateRef.current = state;

  const pushToServer = useCallback(
    async (valueToSave) => {
      try {
        const res = await fetch('/api/state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({ key: fullKey, value: valueToSave }),
        });
        if (res.ok) {
          pendingPushRef.current = false;
          lastSyncErrorRef.current = null;
        } else {
          const errData = await res.json().catch(() => ({}));
          lastSyncErrorRef.current = errData?.error || `HTTP ${res.status}`;
        }
      } catch (err) {
        lastSyncErrorRef.current = err?.message || 'Network error';
      }
    },
    [fullKey]
  );

  useEffect(() => {
    try {
      const serialized = JSON.stringify(state);
      lastSerializedRef.current = serialized;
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

    if (isLocalWriteRef.current) {
      isLocalWriteRef.current = false;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        pushToServer(state);
      }, 250);
    }
  }, [fullKey, state, pushToServer]);

  const pullFromServer = useCallback(async () => {
    if (pendingPushRef.current) {
      await pushToServer(latestStateRef.current);
      return latestStateRef.current;
    }
    try {
      const res = await fetch(`/api/state?key=${encodeURIComponent(fullKey)}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        lastSyncErrorRef.current = errData?.error || `HTTP ${res.status}`;
        return latestStateRef.current;
      }
      lastSyncErrorRef.current = null;
      const data = await res.json();
      if (data?.found && data.value !== undefined) {
        const remoteSerialized = JSON.stringify(data.value);
        if (remoteSerialized !== lastSerializedRef.current) {
          lastSerializedRef.current = remoteSerialized;
          setState(data.value);
        }
        return data.value;
      }
    } catch (err) {
      lastSyncErrorRef.current = err?.message || 'Network error';
    }
    return latestStateRef.current;
  }, [fullKey, pushToServer]);

  useEffect(() => {
    pullFromServer();

    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        pullFromServer();
      }
    };

    if (syncOnFocus) {
      window.addEventListener('focus', handleFocusOrVisible);
      document.addEventListener('visibilitychange', handleFocusOrVisible);
    }

    let pollId = null;
    if (pollIntervalMs > 0) {
      pollId = setInterval(() => {
        if (document.visibilityState === 'visible') {
          pullFromServer();
        }
      }, pollIntervalMs);
    }

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (syncOnFocus) {
        window.removeEventListener('focus', handleFocusOrVisible);
        document.removeEventListener('visibilitychange', handleFocusOrVisible);
      }
      if (pollId) clearInterval(pollId);
    };
  }, [pullFromServer, syncOnFocus, pollIntervalMs]);

  const setPersistedState = useCallback((updater) => {
    isLocalWriteRef.current = true;
    pendingPushRef.current = true;
    setState(updater);
  }, []);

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

  return [state, setPersistedState, pullFromServer, lastSyncErrorRef];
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
