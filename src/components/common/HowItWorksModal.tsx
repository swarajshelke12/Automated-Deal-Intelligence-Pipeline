import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Calendar,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

export const HowItWorksModal: React.FC = () => {
  const { isGuideOpen, closeGuide, setCurrentScreen } = useApp();

  return (
    <AnimatePresence>
      {isGuideOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/30 backdrop-blur-sm"
          onClick={closeGuide}
        >
          <motion.div
            initial={{ opacity: 0, transform: 'scale(0.95) translateY(8px)' }}
            animate={{ opacity: 1, transform: 'scale(1) translateY(0px)' }}
            exit={{ opacity: 0, transform: 'scale(0.97) translateY(4px)' }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-black/[0.08] rounded-3xl w-full max-w-xl flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-black/[0.06] flex items-center justify-between bg-zinc-50/70">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#111111] flex items-center justify-center text-white">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-[#111111]">
                    How meetprep Works
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    Powered by Swaraj Shelke · 100% automated for you
                  </p>
                </div>
              </div>

              <button
                onClick={closeGuide}
                className="p-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-500 hover:text-[#111111] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 text-xs">
              <div className="space-y-3">
                {/* Step 01 */}
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-zinc-50 border border-black/[0.06]">
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white border border-black/[0.08] text-zinc-600 font-semibold shrink-0 mt-0.5">
                    01
                  </span>
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#111111]" />
                      <p className="font-semibold text-[#111111]">Schedule as Usual</p>
                    </div>
                    <p className="text-[11px] text-zinc-500 leading-relaxed">
                      Book your calls in Google Calendar like you normally do. The system automatically detects upcoming meetings with no manual data entry.
                    </p>
                  </div>
                </div>

                {/* Step 02 */}
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-zinc-50 border border-black/[0.06]">
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white border border-black/[0.08] text-zinc-600 font-semibold shrink-0 mt-0.5">
                    02
                  </span>
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#111111]" />
                      <p className="font-semibold text-[#111111]">Autonomous AI Research</p>
                    </div>
                    <p className="text-[11px] text-zinc-500 leading-relaxed">
                      60 minutes prior to your call, AI analyzes past email correspondence and attendee professional background to distill core topics and key opportunities.
                    </p>
                  </div>
                </div>

                {/* Step 03 */}
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-zinc-50 border border-black/[0.06]">
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white border border-black/[0.08] text-zinc-600 font-semibold shrink-0 mt-0.5">
                    03
                  </span>
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                      <p className="font-semibold text-[#111111]">Direct WhatsApp Dispatch</p>
                    </div>
                    <p className="text-[11px] text-zinc-500 leading-relaxed">
                      An executive cheat-sheet with 4 strategic talking points arrives directly on your WhatsApp phone and in this portal before you jump on the call.
                    </p>
                  </div>
                </div>
              </div>

              {/* 12-Hour Security Callout */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 flex items-start gap-2.5 text-[11px] text-emerald-900 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-emerald-950">12-Hour Production Vault:</strong> For enterprise privacy, client API credentials are wiped automatically every 12 hours from the portal. Your data is never permanently stored on external database servers.
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-black/[0.06] bg-zinc-50/70 flex items-center justify-between">
              <button
                onClick={() => {
                  closeGuide();
                  setCurrentScreen('connections');
                }}
                className="text-xs text-zinc-600 hover:text-[#111111] font-medium flex items-center gap-1.5 transition-colors"
              >
                <span>Open Setup Form</span>
                <ArrowRight className="w-3 h-3" />
              </button>

              <button
                onClick={closeGuide}
                className="px-4 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Got It</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
