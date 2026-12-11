import React from 'react';
import type { BreakUiMode } from '../../data/breakUiFixtures';

interface BreakUiToggleProps {
  mode: BreakUiMode;
  onChange: (mode: BreakUiMode) => void;
}

const MODES: { id: BreakUiMode; label: string }[] = [
  { id: 'demo', label: 'Demo data' },
  { id: 'worst', label: 'Worst case' },
  { id: 'empty', label: 'Empty' },
];

export const BreakUiToggle: React.FC<BreakUiToggleProps> = ({ mode, onChange }) => {
  if (!import.meta.env.DEV) return null;

  return (
    <div
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-0.5 p-0.5 rounded-full bg-neutral-200/95 text-neutral-700 shadow-lg border border-neutral-300"
      style={{ fontFamily: 'system-ui, -apple-system, sans-serif', fontSize: '11px' }}
      role="group"
      aria-label="Break UI data mode"
    >
      {MODES.map((m) => {
        const active = mode === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => onChange(m.id)}
            className={`px-2.5 py-1 rounded-full font-medium transition-none ${
              active
                ? 'bg-white text-neutral-950 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-950'
            }`}
          >
            {m.label}
          </button>
        );
      })}
    </div>
  );
};
