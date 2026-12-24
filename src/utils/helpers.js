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

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function getRawItemId(item) {
  if (item && typeof item === 'object' && item.id !== undefined && item.id !== null) {
    return String(item.id);
  }
  if (typeof item === 'string' || typeof item === 'number') {
    return String(item);
  }
  return null;
}

function mergeLocalAndServer(serverValue, localValue, baseValue, deletedIds) {
  const deletedSet = new Set(Array.from(deletedIds || []).map(String));

  if (Array.isArray(serverValue) && Array.isArray(localValue)) {
    const baseArr = Array.isArray(baseValue) ? baseValue : [];
    const baseById = new Map();
    for (const item of baseArr) {
      const id = getRawItemId(item);
      if (id) baseById.set(id, item);
    }

    const localById = new Map();
    for (const item of localValue) {
      const id = getRawItemId(item);
      if (id) localById.set(id, item);
    }

    const serverById = new Map();
    for (const item of serverValue) {
      const id = getRawItemId(item);
      if (id) serverById.set(id, item);
    }

    const result = [];
    for (const serverItem of serverValue) {
      const id = getRawItemId(serverItem);
      if (!id) {
        result.push(serverItem);
        continue;
      }
      if (deletedSet.has(id)) {
        continue;
      }
      if (localById.has(id)) {
        const localItem = localById.get(id);
        const baseItem = baseById.get(id);
        const localChanged = !baseItem || JSON.stringify(localItem) !== JSON.stringify(baseItem);
        if (localChanged) {
          if (isPlainObject(baseItem) && isPlainObject(serverItem) && isPlainObject(localItem)) {
            const mergedItem = { ...serverItem };
            for (const k of Object.keys(localItem)) {
              if (JSON.stringify(localItem[k]) !== JSON.stringify(baseItem[k])) {
                mergedItem[k] = localItem[k];
              }
            }
            result.push(mergedItem);
          } else {
            result.push(localItem);
          }
        } else {
          result.push(serverItem);
        }
      } else {
        result.push(serverItem);
      }
    }

    for (const localItem of localValue) {
      const id = getRawItemId(localItem);
      if (id && !serverById.has(id)) {
        const baseItem = baseById.get(id);
        if (!baseItem || JSON.stringify(localItem) !== JSON.stringify(baseItem)) {
          result.push(localItem);
        }
      }
    }

    return result;
  }

  if (isPlainObject(serverValue) && isPlainObject(localValue)) {
    const baseObj = isPlainObject(baseValue) ? baseValue : {};
    const merged = { ...serverValue };
    for (const k of Object.keys(localValue)) {
      if (JSON.stringify(localValue[k]) !== JSON.stringify(baseObj[k])) {
        merged[k] = localValue[k];
      }
    }
    return merged;
  }

  return localValue;
}

function readStorageJson(storageKey, fallback) {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export function usePersistedState(key, defaultValue, options = {}) {
  const { syncOnFocus = true, pollIntervalMs = 0 } = options;
  const fullKey = `${STORAGE_KEY}_${key}`;
  const updatedAtKey = `${fullKey}__updatedAt`;
  const serverBaseKey = `${fullKey}__serverBase`;

  const [state, setState] = useState(() => readStorageJson(fullKey, defaultValue));

  const saveTimerRef = useRef(null);
  const pendingPushRef = useRef(false);
  const isLocalWriteRef = useRef(false);
  const lastSerializedRef = useRef('');
  const latestStateRef = useRef(state);
  const lastSyncErrorRef = useRef(null);
  const baseUpdatedAtRef = useRef(readStorageJson(updatedAtKey, null));
  const lastServerValueRef = useRef(readStorageJson(serverBaseKey, defaultValue));
  const pendingDeletedIdsRef = useRef(new Set());
  latestStateRef.current = state;

  const persistServerMeta = useCallback(
    (updatedAt, serverVal) => {
      if (updatedAt !== undefined) {
        baseUpdatedAtRef.current = updatedAt;
        try {
          if (updatedAt === null) {
            localStorage.removeItem(updatedAtKey);
          } else {
            localStorage.setItem(updatedAtKey, JSON.stringify(updatedAt));
          }
        } catch {
          // Ignore storage quota errors
        }
      }
      if (serverVal !== undefined) {
        lastServerValueRef.current = serverVal;
        try {
          localStorage.setItem(serverBaseKey, JSON.stringify(serverVal));
        } catch {
          // Ignore storage quota errors
        }
      }
    },
    [updatedAtKey, serverBaseKey]
  );

  const pushToServer = useCallback(
    async (valueToSave, retryCount = 0) => {
      try {
        const res = await fetch('/api/state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            key: fullKey,
            value: valueToSave,
            baseUpdatedAt: baseUpdatedAtRef.current,
            deletedIds: Array.from(pendingDeletedIdsRef.current),
          }),
        });

        if (res.status === 409) {
          const conflictData = await res.json().catch(() => ({}));
          if (conflictData?.serverValue !== undefined) {
            const merged = mergeLocalAndServer(
              conflictData.serverValue,
              latestStateRef.current,
              lastServerValueRef.current,
              pendingDeletedIdsRef.current
            );
            persistServerMeta(conflictData.updatedAt ?? null, conflictData.serverValue);
            const mergedSerialized = JSON.stringify(merged);
            lastSerializedRef.current = mergedSerialized;
            latestStateRef.current = merged;
            setState(merged);
            if (retryCount < 2) {
              return pushToServer(merged, retryCount + 1);
            }
          }
          lastSyncErrorRef.current = conflictData?.error || 'Conflict';
          return;
        }

        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          const savedValue = data?.value !== undefined ? data.value : valueToSave;
          persistServerMeta(data?.updatedAt ?? baseUpdatedAtRef.current, savedValue);
          pendingPushRef.current = false;
          pendingDeletedIdsRef.current.clear();
          lastSyncErrorRef.current = null;

          if (data?.value !== undefined) {
            const serverSerialized = JSON.stringify(data.value);
            if (serverSerialized !== lastSerializedRef.current) {
              lastSerializedRef.current = serverSerialized;
              latestStateRef.current = data.value;
              setState(data.value);
            }
          }
        } else {
          const errData = await res.json().catch(() => ({}));
          lastSyncErrorRef.current = errData?.error || `HTTP ${res.status}`;
        }
      } catch (err) {
        lastSyncErrorRef.current = err?.message || 'Network error';
      }
    },
    [fullKey, persistServerMeta]
  );

  useEffect(() => {
    try {
      const serialized = JSON.stringify(state);
      lastSerializedRef.current = serialized;
      const prev = localStorage.getItem(fullKey);
      if (prev !== serialized) {
        localStorage.setItem(fullKey, serialized);
        if (syncChannel) {
          syncChannel.postMessage({
            key: fullKey,
            value: state,
            updatedAt: baseUpdatedAtRef.current,
          });
        }
      }
    } catch {
      // Ignore storage quota errors
    }

    if (isLocalWriteRef.current) {
      isLocalWriteRef.current = false;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        pushToServer(latestStateRef.current);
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
        persistServerMeta(data.updatedAt ?? null, data.value);
        const remoteSerialized = JSON.stringify(data.value);
        if (remoteSerialized !== lastSerializedRef.current) {
          lastSerializedRef.current = remoteSerialized;
          latestStateRef.current = data.value;
          setState(data.value);
        }
        return data.value;
      }
    } catch (err) {
      lastSyncErrorRef.current = err?.message || 'Network error';
    }
    return latestStateRef.current;
  }, [fullKey, pushToServer, persistServerMeta]);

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
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (Array.isArray(prev) && Array.isArray(next)) {
        const nextIds = new Set(next.map(getRawItemId).filter(Boolean));
        for (const item of prev) {
          const id = getRawItemId(item);
          if (id && !nextIds.has(id)) {
            pendingDeletedIdsRef.current.add(id);
          }
        }
        for (const id of nextIds) {
          pendingDeletedIdsRef.current.delete(id);
        }
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === fullKey && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          lastSerializedRef.current = e.newValue;
          latestStateRef.current = parsed;
          setState(parsed);
        } catch {
          // Ignore parse errors
        }
      } else if (e.key === updatedAtKey && e.newValue) {
        try {
          baseUpdatedAtRef.current = JSON.parse(e.newValue);
        } catch {
          // Ignore parse errors
        }
      } else if (e.key === serverBaseKey && e.newValue) {
        try {
          lastServerValueRef.current = JSON.parse(e.newValue);
        } catch {
          // Ignore parse errors
        }
      }
    };
    const onBroadcast = (e) => {
      if (e.data?.key === fullKey) {
        lastSerializedRef.current = JSON.stringify(e.data.value);
        latestStateRef.current = e.data.value;
        if (e.data.updatedAt !== undefined) {
          baseUpdatedAtRef.current = e.data.updatedAt;
        }
        setState(e.data.value);
      }
    };
    window.addEventListener('storage', onStorage);
    if (syncChannel) syncChannel.addEventListener('message', onBroadcast);
    return () => {
      window.removeEventListener('storage', onStorage);
      if (syncChannel) syncChannel.removeEventListener('message', onBroadcast);
    };
  }, [fullKey, updatedAtKey, serverBaseKey]);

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
