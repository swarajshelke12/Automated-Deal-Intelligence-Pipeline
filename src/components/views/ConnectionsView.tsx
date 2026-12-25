import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import type { WorkflowCredentials } from '../../types';
import {
  Mail,
  Bot,
  Key,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  Clock,
  ArrowRight,
  RotateCcw,
  ExternalLink,
  RefreshCw
} from 'lucide-react';

function formatRemainingTime(ms: number): string {
  if (ms <= 0) return '00h 00m 00s';
  const t = new Date(ms).toISOString().slice(11, 19).split(':');
  return `${t[0]}h ${t[1]}m ${t[2]}s`;
}

export type FieldKey =
  | 'googleClientId'
  | 'googleClientSecret'
  | 'googleAccountEmail'
  | 'openAiApiKey'
  | 'apifyApiKey';

export type FieldErrors = Partial<Record<FieldKey, string>>;

export function validateSingleField(field: FieldKey, rawValue: string | undefined): string | undefined {
  const val = rawValue ? rawValue.trim() : '';

  switch (field) {
    case 'googleClientId':
      if (!val) return 'This field is remaining: Enter your Google Client ID.';
      if (val.length < 15 || (!val.includes('.apps.googleusercontent.com') && val.length < 20)) {
        return 'Invalid format: Must be a valid Google Client ID (e.g. xxxxx.apps.googleusercontent.com).';
      }
      return undefined;

    case 'googleClientSecret':
      if (!val) return 'This field is remaining: Enter your Google Client Secret.';
      if (val.length < 8) {
        return 'Invalid format: Client Secret must be at least 8 characters (e.g. GOCSPX-xxxxxx).';
      }
      return undefined;

    case 'openAiApiKey':
      if (!val) return 'This field is remaining: Enter your AI API Key (Groq or OpenAI).';
      if (!val.startsWith('sk-') && !val.startsWith('gsk_')) {
        return 'Invalid format: Must start with "gsk_" (Groq) or "sk-" (OpenAI).';
      }
      if (val.length < 15) {
        return 'Invalid format: API Key must be at least 15 characters.';
      }
      return undefined;

    case 'apifyApiKey':
      if (!val) return 'This field is remaining: Enter your Apify API Key.';
      if (!val.startsWith('apify_') || val.length < 15) {
        return 'Invalid format: Must start with "apify_api_" or "apify_" (min 15 chars).';
      }
      return undefined;

    default:
      return undefined;
  }
}

export function validateAllFields(form: WorkflowCredentials): {
  errors: FieldErrors;
  isValid: boolean;
  remainingCount: number;
  formatErrorCount: number;
  summaryMessage: string;
} {
  const errors: FieldErrors = {};
  let remainingCount = 0;
  let formatErrorCount = 0;

  const requiredKeys: FieldKey[] = [
    'googleClientId',
    'googleClientSecret',
    'openAiApiKey',
    'apifyApiKey'
  ];

  requiredKeys.forEach((key) => {
    const val = (form[key as keyof WorkflowCredentials] as string) || '';
    if (!val.trim()) {
      errors[key] = 'This field is remaining: Please enter your credential.';
      remainingCount++;
    } else {
      const err = validateSingleField(key, val);
      if (err) {
        errors[key] = err;
        formatErrorCount++;
      }
    }
  });

  const isValid = Object.keys(errors).length === 0;

  let summaryMessage = '';
  if (!isValid) {
    if (remainingCount === 6) {
      summaryMessage = 'Cannot activate: All 6 required credential fields are remaining.';
    } else if (remainingCount > 0 && formatErrorCount > 0) {
      summaryMessage = `Cannot activate: ${remainingCount} field(s) remaining and ${formatErrorCount} invalid format(s).`;
    } else if (remainingCount > 0) {
      summaryMessage = `Cannot activate: ${remainingCount} required credential field(s) remaining.`;
    } else {
      summaryMessage = 'Cannot activate: Please correct invalid credential formats highlighted below.';
    }
  }

  return { errors, isValid, remainingCount, formatErrorCount, summaryMessage };
}

interface SimpleFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  onBlur?: () => void;
  placeholder: string;
  hint?: string;
  isPassword?: boolean;
  error?: string;
  isValid?: boolean;
  required?: boolean;
  externalLink?: string;
  externalLinkLabel?: string;
}

const SimpleField: React.FC<SimpleFieldProps> = ({
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  hint,
  isPassword = true,
  error,
  isValid = false,
  required = true,
  externalLink,
  externalLinkLabel = 'Get Key / Link ↗'
}) => {
  const [show, setShow] = useState(false);
  const isFilled = value.trim().length > 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-zinc-700 flex items-center gap-1.5 flex-wrap">
          <span>{label}</span>
          {required && <span className="text-amber-600 text-xs" title="Required field">*</span>}
          {isValid && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
          {error && <AlertCircle className="w-3.5 h-3.5 text-red-500" />}
        </label>
        <div className="flex items-center gap-2 text-[11px] shrink-0">
          {externalLink && (
            <a
              href={externalLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 hover:text-emerald-900 font-medium inline-flex items-center gap-1 transition-colors hover:underline"
              title={`Open ${label} portal directly`}
            >
              <span>{externalLinkLabel}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {hint && <span className="text-zinc-400 hidden xs:inline">{hint}</span>}
        </div>
      </div>

      <div className="relative">
        <input
          type={isPassword && !show ? 'password' : 'text'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          className={`w-full bg-zinc-50 border rounded-xl px-3.5 py-2.5 text-xs text-[#111111] placeholder-zinc-400 focus:outline-none focus:bg-white transition-all pr-10 font-mono ${
            error
              ? 'border-red-300 focus:border-red-500 ring-2 ring-red-500/10 bg-red-50/40'
              : isValid
              ? 'border-emerald-300 focus:border-emerald-600 ring-2 ring-emerald-500/10'
              : 'border-black/[0.09] focus:border-[#111111]'
          }`}
        />
        {isPassword && isFilled && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#111111] p-1 transition-colors"
            title={show ? 'Hide value' : 'Show value'}
          >
            {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {error && (
        <p className="text-[11px] text-red-600 flex items-center gap-1.5 mt-1 leading-tight">
          <AlertCircle className="w-3 h-3 text-red-500 flex-shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};

export const ConnectionsView: React.FC = () => {
  const {
    credentials,
    updateCredentials,
    resetForNewCredentials,
    setCurrentScreen,
    openGuide,
    showToast,
    syncCalendar,
    isSyncing,
    workflowStatus
  } = useApp();

  const [form, setForm] = useState<WorkflowCredentials>(credentials);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const [remainingMs, setRemainingMs] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setForm(credentials);
  }, [credentials]);

  useEffect(() => {
    const updateTimer = () => {
      if (credentials.expiresAtTimestamp) {
        const diff = credentials.expiresAtTimestamp - Date.now();
        setRemainingMs(Math.max(0, diff));
      } else {
        setRemainingMs(0);
      }
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [credentials.expiresAtTimestamp]);

  const setField = (field: FieldKey, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (hasAttemptedSubmit || touched[field]) {
      const err = validateSingleField(field, value);
      setErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleBlur = (field: FieldKey) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const val = (form[field as keyof WorkflowCredentials] as string) || '';
    const err = validateSingleField(field, val);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const isLocked = credentials.status === 'Locked & Secured';
  const hasSavedBefore = (() => {
    try { return localStorage.getItem('meetprep_configured') === 'true'; } catch { return false; }
  })();

  const isConfigured =
    (credentials.status === 'Submitted' || credentials.status === 'Configured' || hasSavedBefore) && !isLocked;

  // Individual card readiness checks
  const isGoogleValid =
    Boolean(form.googleClientId?.trim() && form.googleClientSecret?.trim()) &&
    !validateSingleField('googleClientId', form.googleClientId) &&
    !validateSingleField('googleClientSecret', form.googleClientSecret);

  const isOpenAiValid =
    Boolean(form.openAiApiKey?.trim()) &&
    !validateSingleField('openAiApiKey', form.openAiApiKey);

  const isApifyValid =
    Boolean(form.apifyApiKey?.trim()) &&
    !validateSingleField('apifyApiKey', form.apifyApiKey);

  const readyCardsCount = [isGoogleValid, isOpenAiValid, isApifyValid].filter(Boolean).length;
  const showLockedBanner = (isLocked || hasSavedBefore) && !isUpdating && readyCardsCount === 0;

  const handleSaveAndContinue = async () => {
    setHasAttemptedSubmit(true);
    const { errors: newErrors, isValid, summaryMessage } = validateAllFields(form);

    if (!isValid) {
      setErrors(newErrors);
      showToast(summaryMessage, 'error');
      return;
    }

    setErrors({});
    setIsSaving(true);
    await updateCredentials(form);
    setIsSaving(false);
    showToast('✓ Credentials verified and secured in 12-hour vault!', 'success');
    setCurrentScreen('dashboard');
  };

  const handleReset = () => {
    resetForNewCredentials();
    setErrors({});
    setTouched({});
    setHasAttemptedSubmit(false);
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* ── Top Header ──────────────────────────────────────────────────────── */}
      <div className="studio-card rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-display text-lg font-bold text-[#111111]">Settings &amp; Connections</h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                  isConfigured
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : readyCardsCount === 3
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-amber-50 border-amber-200 text-amber-700'
                }`}
              >
                {showLockedBanner
                  ? 'Locked & Secured'
                  : isConfigured
                  ? 'Active'
                  : readyCardsCount === 3
                  ? '3 of 3 Ready to Save'
                  : `${readyCardsCount} of 3 Ready`}
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              {showLockedBanner
                ? 'Your credentials are locked and active on the backend. Only update below if you need to change a key.'
                : 'Connect your Google, AI, and Apify keys below. Advanced webhook settings are tucked away underneath.'}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={openGuide}
              className="px-4 py-2 rounded-full bg-zinc-100 hover:bg-zinc-200/80 text-[#111111] text-xs font-medium border border-black/[0.06] transition-colors"
            >
              Help Guide
            </button>
          </div>
        </div>

        {/* 12-Hour Ephemeral Privacy Assurance Banner (Admin sees vault timer, Client sees simple note) */}
        <div className="mt-4 pt-4 border-t border-black/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[11px] text-zinc-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>
              <strong className="text-[#111111]">Simple &amp; Secure:</strong> Keys stay in browser memory for 8 hours and auto-purge.
            </span>
          </div>
          {isConfigured && credentials.expiresAtTimestamp && (
            <div className="flex items-center gap-1.5 text-amber-700 font-mono text-[11px] bg-amber-50 px-3 py-1 rounded-full border border-amber-200 flex-shrink-0">
              <Clock className="w-3 h-3" />
              <span>Auto-purges in: {formatRemainingTime(remainingMs)}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Locked & Secured State (only shows Update button, no wipe) ──────── */}
      {showLockedBanner ? (
        <div className="studio-card rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-emerald-200 bg-emerald-50/40">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-[#111111]">Credentials Locked &amp; Secured</h3>
              <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                Your integration keys have been handed off and locked for security. Your automation keeps running—you only need to update if a key changes.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsUpdating(true)}
            className="px-4 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
          >
            Update Credentials
          </button>
        </div>
      ) : (
      <>
      {/* ── 3 Connection Cards ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Google Calendar & Gmail */}
        <div className="studio-card rounded-3xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-zinc-100 border border-black/[0.06] flex items-center justify-center text-[#111111]">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-xs font-bold text-[#111111]">Google Calendar &amp; Gmail</h3>
                <p className="text-[11px] text-zinc-500">Reads upcoming invites &amp; email threads</p>
              </div>
            </div>
            {isGoogleValid ? (
              <span className="flex items-center gap-1 text-[10px] text-emerald-700 font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Ready
              </span>
            ) : errors.googleClientId || errors.googleClientSecret ? (
              <span className="text-[10px] text-red-600 font-semibold px-2 py-0.5 rounded-full bg-red-50 border border-red-200">Error</span>
            ) : (
              <span className="text-[10px] text-amber-700 font-semibold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200">Pending</span>
            )}
          </div>

          <SimpleField
            label="Google Calendar Email"
            value={form.googleAccountEmail || ''}
            onChange={(val) => setField('googleAccountEmail', val)}
            placeholder="e.g. client@company.com"
            hint="Calendar where your meetings are scheduled"
            isPassword={false}
            required={false}
            externalLink="https://calendar.google.com/"
            externalLinkLabel="Open Google Calendar ↗"
          />

          <SimpleField
            label="Client ID (OAuth)"
            value={form.googleClientId}
            onChange={(val) => setField('googleClientId', val)}
            onBlur={() => handleBlur('googleClientId')}
            error={errors.googleClientId}
            isValid={isGoogleValid || (Boolean(form.googleClientId.trim()) && !errors.googleClientId && !validateSingleField('googleClientId', form.googleClientId))}
            placeholder="xxxxxx.apps.googleusercontent.com"
            hint="Google Cloud Console"
            externalLink="https://console.cloud.google.com/apis/credentials"
            externalLinkLabel="Get Google OAuth Keys ↗"
          />
          <SimpleField
            label="Client Secret (OAuth)"
            value={form.googleClientSecret}
            onChange={(val) => setField('googleClientSecret', val)}
            onBlur={() => handleBlur('googleClientSecret')}
            error={errors.googleClientSecret}
            isValid={isGoogleValid || (Boolean(form.googleClientSecret.trim()) && !errors.googleClientSecret && !validateSingleField('googleClientSecret', form.googleClientSecret))}
            placeholder="GOCSPX-xxxxxx"
            hint="Google Cloud Console"
            externalLink="https://console.cloud.google.com/apis/credentials"
            externalLinkLabel="Google Credentials ↗"
          />

          <div className="pt-1">
            <button
              type="button"
              onClick={syncCalendar}
              disabled={isSyncing}
              className="w-full py-2.5 px-3 rounded-full bg-zinc-100 hover:bg-zinc-200/80 text-[#111111] text-xs font-medium border border-black/[0.06] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-zinc-600 ${isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
              <span>{isSyncing ? 'Getting Meetings...' : 'Get Meetings'}</span>
            </button>
          </div>
        </div>

        {/* Card 2: AI Intelligence (Groq / OpenAI) */}
        <div className="studio-card rounded-3xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-zinc-100 border border-black/[0.06] flex items-center justify-center text-[#111111]">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-xs font-bold text-[#111111]">AI Intelligence (Groq &amp; OpenAI)</h3>
                <p className="text-[11px] text-zinc-500">Powers Attendee Research, Gmail Recap &amp; LinkedIn Summarizer</p>
              </div>
            </div>
            {isOpenAiValid ? (
              <span className="flex items-center gap-1 text-[10px] text-emerald-700 font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Ready
              </span>
            ) : errors.openAiApiKey ? (
              <span className="text-[10px] text-red-600 font-semibold px-2 py-0.5 rounded-full bg-red-50 border border-red-200">Error</span>
            ) : (
              <span className="text-[10px] text-amber-700 font-semibold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200">Pending</span>
            )}
          </div>

          <SimpleField
            label="AI Provider API Key (Groq or OpenAI)"
            value={form.openAiApiKey}
            onChange={(val) => setField('openAiApiKey', val)}
            onBlur={() => handleBlur('openAiApiKey')}
            error={errors.openAiApiKey}
            isValid={isOpenAiValid || (Boolean(form.openAiApiKey.trim()) && !errors.openAiApiKey && !validateSingleField('openAiApiKey', form.openAiApiKey))}
            placeholder="gsk_... (Groq) or sk-... (OpenAI)"
            hint="Groq Console / OpenAI API"
            externalLink="https://console.groq.com/keys"
            externalLinkLabel="Get Groq Key ↗"
          />
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-zinc-50 border border-black/[0.06] text-[11px] text-zinc-500">
            <span>Or using OpenAI directly?</span>
            <a
              href="https://platform.openai.com/api-keys"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#111111] font-medium inline-flex items-center gap-1 hover:underline"
            >
              <span>Get OpenAI Key ↗</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Card 3: Executive Research (Apify & LinkedIn) */}
        <div className="studio-card rounded-3xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-zinc-100 border border-black/[0.06] flex items-center justify-center text-[#111111]">
                <Key className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-xs font-bold text-[#111111]">Attendee Research (Apify)</h3>
                <p className="text-[11px] text-zinc-500">Pulls attendee career &amp; company background</p>
              </div>
            </div>
            {isApifyValid ? (
              <span className="flex items-center gap-1 text-[10px] text-emerald-700 font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Ready
              </span>
            ) : errors.apifyApiKey ? (
              <span className="text-[10px] text-red-600 font-semibold px-2 py-0.5 rounded-full bg-red-50 border border-red-200">Error</span>
            ) : (
              <span className="text-[10px] text-amber-700 font-semibold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200">Pending</span>
            )}
          </div>

          <SimpleField
            label="Apify API Key"
            value={form.apifyApiKey}
            onChange={(val) => setField('apifyApiKey', val)}
            onBlur={() => handleBlur('apifyApiKey')}
            error={errors.apifyApiKey}
            isValid={isApifyValid || (Boolean(form.apifyApiKey.trim()) && !errors.apifyApiKey && !validateSingleField('apifyApiKey', form.apifyApiKey))}
            placeholder="apify_api_xxxxxxxxxxxx"
            hint="Apify Console Integrations"
            externalLink="https://console.apify.com/account/integrations"
            externalLinkLabel="Get Apify Key ↗"
          />
        </div>
      </div>

      {/* ── Collapsible Advanced Configuration (keeps client UI clean) ────── */}
      <details className="studio-card rounded-2xl overflow-hidden text-xs">
        <summary className="px-5 py-3.5 text-zinc-600 hover:text-[#111111] cursor-pointer select-none flex items-center justify-between font-medium">
          <span>Advanced Configuration &amp; Help (Webhook URL, Setup Guide)</span>
          <span className="text-[10px] font-mono text-zinc-400">Optional</span>
        </summary>
        <div className="p-5 pt-3 border-t border-black/[0.06] space-y-4 bg-zinc-50/60">
          <div className="space-y-1.5 text-xs text-zinc-600 leading-relaxed">
            <p>• <strong className="text-[#111111]">Google OAuth:</strong> Google Cloud Console → APIs &amp; Services → Credentials → OAuth 2.0 Client ID.</p>
            <p>• <strong className="text-[#111111]">Groq / OpenAI:</strong> <span className="font-mono text-[#111111]">console.groq.com</span> (<span className="font-mono">gsk_</span>) or <span className="font-mono text-[#111111]">platform.openai.com</span> (<span className="font-mono">sk-</span>).</p>
            <p>• <strong className="text-[#111111]">Apify:</strong> <span className="font-mono text-[#111111]">console.apify.com</span> → Settings → Integrations (<span className="font-mono">apify_api_</span>).</p>
          </div>
          <div className="pt-2 border-t border-black/[0.06] flex items-center justify-between text-[11px] text-zinc-500">
            <span>Workflow status</span>
            <span className="text-emerald-700 font-mono text-[10px]">
              {workflowStatus.isActive ? '● Active' : '● Standby'}
            </span>
          </div>
        </div>
      </details>

      {/* ── Primary Action Bar ──────────────────────────────────────────────── */}
      <div className="studio-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <Clock className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>8-hour ephemeral browser storage</span>
        </div>

        <div className="flex items-center gap-2.5 justify-end">
          {isConfigured && !showLockedBanner && (
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-[#111111] text-xs font-medium border border-black/[0.08] transition-colors flex items-center gap-1.5"
              title="Clear form to enter updated credentials"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Form</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSaveAndContinue}
            disabled={isSaving}
            className={`px-5 py-2.5 rounded-full text-xs font-semibold transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 ${
              readyCardsCount === 3
                ? 'bg-[#111111] hover:bg-zinc-800 text-white'
                : 'bg-zinc-200 hover:bg-zinc-300 text-[#111111]'
            }`}
          >
            <span>{isSaving ? 'Saving...' : 'Save & Continue to Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      </>
      )}
    </div>
  );
};
