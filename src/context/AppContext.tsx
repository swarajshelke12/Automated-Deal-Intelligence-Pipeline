import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast as sonnerToast } from 'sonner';
import type { Screen, Meeting, WorkflowCredentials, WorkflowStatus } from '../types';
import { initialMeetings, initialCredentials, mockWorkflowStatus } from '../data/mockData';
import {
  sendCredentialsToWebhook,
  triggerMeetingSync
} from '../services/webhookService';
import { fetchMeetingsFromDb, isSupabaseConfigured } from '../services/meetingService';

export const LOCK_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours in milliseconds (Production setting)

export function isCredentialComplete(creds: Partial<WorkflowCredentials>): boolean {
  return Boolean(
    creds.googleClientId?.trim() &&
    creds.googleClientSecret?.trim() &&
    creds.openAiApiKey?.trim() &&
    creds.apifyApiKey?.trim()
  );
}

function sanitizeCredentialsIfExpired(creds: WorkflowCredentials): WorkflowCredentials {
  if (creds.expiresAtTimestamp && Date.now() >= creds.expiresAtTimestamp) {
    return {
      googleClientId: '',
      googleClientSecret: '',
      openAiApiKey: '',
      apifyApiKey: '',
      status: 'Locked & Expired',
      lastSubmitted: creds.lastSubmitted,
      submittedAtTimestamp: creds.submittedAtTimestamp,
      expiresAtTimestamp: creds.expiresAtTimestamp,
    };
  }

  // If status claims Submitted/Configured but required fields are missing, treat as Not Configured
  if ((creds.status === 'Submitted' || creds.status === 'Configured') && !isCredentialComplete(creds)) {
    return initialCredentials;
  }

  return creds;
}

interface AppContextType {
  currentScreen: Screen;
  setCurrentScreen: (screen: Screen) => void;
  selectedMeetingId: string;
  setSelectedMeetingId: (id: string) => void;
  meetings: Meeting[];
  clearMeetings: () => void;
  credentials: WorkflowCredentials;
  updateCredentials: (updates: Partial<WorkflowCredentials>) => Promise<void>;
  resetForNewCredentials: () => void;
  viewMeetingPrep: (meetingId: string) => void;
  workflowStatus: WorkflowStatus;
  isGuideOpen: boolean;
  openGuide: () => void;
  closeGuide: () => void;
  justCompletedSetup: boolean;
  dismissCompletedSetupNotice: () => void;
  isSyncing: boolean;
  syncCalendar: () => Promise<void>;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  isAuthenticated: boolean;
  authenticatedClient: string | null;
  login: (id: string, pass: string, remember?: boolean) => { success: boolean; message: string };
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const sessionAuth = sessionStorage.getItem('meetprep_auth');
      if (sessionAuth === 'true') return true;
      const localAuth = localStorage.getItem('meetprep_auth');
      if (localAuth === 'true') return true;
    } catch { }
    return false;
  });

  const [authenticatedClient, setAuthenticatedClient] = useState<string | null>(() => {
    try {
      return (
        sessionStorage.getItem('meetprep_client_id') ||
        localStorage.getItem('meetprep_client_id') ||
        null
      );
    } catch {
      return null;
    }
  });

  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');
  const [meetings, setMeetings] = useState<Meeting[]>(() => {
    try {
      const saved = localStorage.getItem('meetprep_meetings');
      if (saved) return JSON.parse(saved);
    } catch { }
    return initialMeetings;
  });
  const [selectedMeetingId, setSelectedMeetingId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('meetprep_meetings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[0].id;
      }
    } catch { }
    return '';
  });
  const [justCompletedSetup, setJustCompletedSetup] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  useEffect(() => {
    try {
      if (meetings.length > 0) {
        localStorage.setItem('meetprep_meetings', JSON.stringify(meetings));
      } else {
        localStorage.removeItem('meetprep_meetings');
      }
    } catch { }
  }, [meetings]);

  // Initialize credentials from localStorage if available, applying auto-purge if >12h
  const [credentials, setCredentials] = useState<WorkflowCredentials>(() => {
    try {
      const saved = localStorage.getItem('meetprep_credentials');
      if (saved) {
        const parsed = JSON.parse(saved) as WorkflowCredentials;
        return sanitizeCredentialsIfExpired(parsed);
      }
    } catch {
      // Fallback to initial blank credentials
    }
    return initialCredentials;
  });

  const [workflowStatus, setWorkflowStatus] = useState<WorkflowStatus>(() => {
    return {
      ...mockWorkflowStatus,
      isActive: credentials.status === 'Submitted' || credentials.status === 'Configured',
    };
  });

  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);

  const openGuide = () => setIsGuideOpen(true);
  const closeGuide = () => setIsGuideOpen(false);
  const dismissCompletedSetupNotice = () => setJustCompletedSetup(false);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    if (type === 'error') sonnerToast.error(message);
    else if (type === 'info') sonnerToast.info(message);
    else sonnerToast.success(message);
  };

  // Periodic security check to automatically trigger 12h lock & purge
  useEffect(() => {
    const timer = setInterval(() => {
      setCredentials((prev) => {
        if (
          prev.expiresAtTimestamp &&
          Date.now() >= prev.expiresAtTimestamp &&
          prev.status !== 'Locked & Expired'
        ) {
          const sanitized = sanitizeCredentialsIfExpired(prev);
          try {
            localStorage.setItem('meetprep_credentials', JSON.stringify(sanitized));
          } catch { }
          return sanitized;
        }
        return prev;
      });
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const updateCredentials = async (updates: Partial<WorkflowCredentials>) => {
    const now = Date.now();
    const expiresAt = now + LOCK_DURATION_MS;
    const formattedTime = new Date(now).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const isComplete = isCredentialComplete(updates);

    const newCreds: WorkflowCredentials = {
      ...credentials,
      ...updates,
      status: isComplete ? 'Submitted' : 'Not Configured',
      submittedAtTimestamp: isComplete ? now : undefined,
      expiresAtTimestamp: isComplete ? expiresAt : undefined,
      lastSubmitted: isComplete ? `${formattedTime} (Auto-locks in 8h)` : undefined,
    };

    setCredentials(newCreds);

    if (isComplete) {
      setWorkflowStatus((prev) => ({
        ...prev,
        isActive: true,
        lastRunAt: 'Just now',
        nextRunAt: 'In 60 minutes',
      }));
      setJustCompletedSetup(true);
    }

    try {
      localStorage.setItem('meetprep_credentials', JSON.stringify(newCreds));
    } catch { }

    if (isComplete) {
      // Asynchronously dispatch to production n8n webhook if endpoint configured
      const res = await sendCredentialsToWebhook(newCreds);
      if (res.meetings && res.meetings.length > 0) {
        setMeetings(res.meetings);
        setSelectedMeetingId((prev) => prev || res.meetings![0].id);
      }
    }
  };

  // Load saved briefings from Supabase on mount when configured
  useEffect(() => {
    if (!isAuthenticated || !isSupabaseConfigured()) return;
    fetchMeetingsFromDb()
      .then((rows) => {
        if (rows) {
          setMeetings(rows);
          if (rows.length > 0) setSelectedMeetingId((prev) => prev || rows[0].id);
        }
      })
      .catch((err) => showToast(`Database load failed: ${err?.message || 'Check Supabase keys'}`, 'error'));
  }, [isAuthenticated]);

  const syncCalendar = async () => {
    setIsSyncing(true);
    const result = await triggerMeetingSync();
    if (isSupabaseConfigured()) {
      try {
        const rows = await fetchMeetingsFromDb();
        if (rows) {
          setMeetings(rows);
          if (rows.length > 0) setSelectedMeetingId((prev) => prev || rows[0].id);
        }
      } catch (err: any) {
        showToast(`Database refresh failed: ${err?.message || 'Check Supabase keys'}`, 'error');
      }
    } else if (result.meetings && result.meetings.length > 0) {
      setMeetings(result.meetings);
      setSelectedMeetingId((prev) => prev || result.meetings![0].id);
    }
    setIsSyncing(false);
    if (result.success) {
      setWorkflowStatus((prev) => ({
        ...prev,
        lastRunAt: 'Just now',
      }));
    }
    showToast(result.message, result.success ? 'success' : 'error');
  };

  const clearMeetings = () => {
    setMeetings([]);
    setSelectedMeetingId('');
    try {
      localStorage.removeItem('meetprep_meetings');
    } catch {}
    showToast('Cleared all meetings from CRM.', 'info');
  };

  const resetForNewCredentials = () => {
    const blankCreds: WorkflowCredentials = {
      googleClientId: '',
      googleClientSecret: '',
      openAiApiKey: '',
      apifyApiKey: '',
      status: 'Not Configured',
    };
    setCredentials(blankCreds);
    setMeetings([]);
    try {
      localStorage.removeItem('meetprep_credentials');
      localStorage.removeItem('meetprep_meetings');
    } catch { }
    showToast('Credentials cleared for re-entry.', 'info');
  };

  const viewMeetingPrep = (meetingId: string) => {
    setSelectedMeetingId(meetingId);
    setCurrentScreen('preparation');
  };

  const login = (id: string, pass: string, remember: boolean = true) => {
    const expectedId = ((import.meta as any).env?.VITE_CLIENT_PORTAL_ID || 'client').trim().toLowerCase();
    const expectedPass = ((import.meta as any).env?.VITE_CLIENT_PORTAL_PASSWORD || 'client1234').trim();

    const inputId = id.trim().toLowerCase();
    const inputPass = pass.trim();

    if (inputId === expectedId && inputPass === expectedPass) {
      setIsAuthenticated(true);
      setAuthenticatedClient(inputId);
      try {
        sessionStorage.setItem('meetprep_auth', 'true');
        sessionStorage.setItem('meetprep_client_id', inputId);
        if (remember) {
          localStorage.setItem('meetprep_auth', 'true');
          localStorage.setItem('meetprep_client_id', inputId);
        }
      } catch { }
      showToast('✓ Access granted. Welcome to meetprep CRM.', 'success');
      return { success: true, message: 'Access granted.' };
    }

    const idOk = inputId === expectedId;
    const passOk = inputPass === expectedPass;

    if (!idOk && !passOk) {
      return { success: false, message: 'Invalid Client ID and Password. Both fields are incorrect.' };
    }
    if (!idOk) {
      return { success: false, message: 'Invalid Client ID. Please check your ID and try again.' };
    }
    return { success: false, message: 'Incorrect Password. Please check your password and try again.' };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setAuthenticatedClient(null);
    try {
      sessionStorage.removeItem('meetprep_auth');
      sessionStorage.removeItem('meetprep_client_id');
      localStorage.removeItem('meetprep_auth');
      localStorage.removeItem('meetprep_client_id');
    } catch { }
    showToast('You have been signed out. CRM locked.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        setCurrentScreen,
        selectedMeetingId,
        setSelectedMeetingId,
        meetings,
        clearMeetings,
        credentials,
        updateCredentials,
        resetForNewCredentials,
        viewMeetingPrep,
        workflowStatus,
        isGuideOpen,
        openGuide,
        closeGuide,
        justCompletedSetup,
        dismissCompletedSetupNotice,
        isSyncing,
        syncCalendar,
        showToast,
        isAuthenticated,
        authenticatedClient,
        login,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
