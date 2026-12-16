import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const STORAGE_KEY = 'cybersafe_participant_id';

function generateAnonymousId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `cs_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
  }
  return `cs_${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)}`;
}

function getOrCreateParticipantId() {
  try {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,80}$/.test(existing)) {
      return existing;
    }
    const created = generateAnonymousId();
    localStorage.setItem(STORAGE_KEY, created);
    return created;
  } catch {
    return generateAnonymousId();
  }
}

const CyberSafeContext = createContext(null);

export function CyberSafeProvider({ children }) {
  const [participantId, setParticipantId] = useState(getOrCreateParticipantId);
  const [progress, setProgress] = useState(null);
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [progressError, setProgressError] = useState(null);
  const [language, setLanguage] = useState('en');

  const refreshProgress = useCallback(async (idOverride) => {
    const targetId = idOverride || participantId;
    setLoadingProgress(true);
    setProgressError(null);
    try {
      const data = await api.getProgress(targetId);
      setProgress(data);
    } catch (err) {
      setProgressError(err.message || 'Could not load learning progress.');
    } finally {
      setLoadingProgress(false);
    }
  }, [participantId]);

  useEffect(() => {
    refreshProgress(participantId);
  }, [participantId, refreshProgress]);

  const recordModuleProgress = useCallback(
    async (moduleKey, status, completionPercentage, details = {}) => {
      try {
        const updated = await api.upsertProgress({
          participantId,
          moduleKey,
          status,
          completionPercentage,
          details,
        });
        setProgress(updated);
        return updated;
      } catch (err) {
        setProgressError(err.message || 'Could not save learning progress.');
        return null;
      }
    },
    [participantId]
  );

  const resetAnonymousSession = useCallback(() => {
    const nextId = generateAnonymousId();
    try {
      localStorage.setItem(STORAGE_KEY, nextId);
    } catch {
      // Ignore storage failures in private environments
    }
    setParticipantId(nextId);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'en' ? 'kn' : 'en'));
  }, []);

  const value = {
    participantId,
    progress,
    loadingProgress,
    progressError,
    refreshProgress,
    recordModuleProgress,
    resetAnonymousSession,
    language,
    toggleLanguage,
  };

  return <CyberSafeContext.Provider value={value}>{children}</CyberSafeContext.Provider>;
}

export function useCyberSafe() {
  const ctx = useContext(CyberSafeContext);
  if (!ctx) {
    throw new Error('useCyberSafe must be used within CyberSafeProvider');
  }
  return ctx;
}
