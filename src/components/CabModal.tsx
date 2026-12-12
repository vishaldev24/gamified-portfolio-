import React from 'react';
import { X, Navigation } from 'lucide-react';
import { CAB_STOPS, CabStop } from '../data/portfolioData';

interface CabModalProps {
  open: boolean;
  onSelectStop: (stop: CabStop) => void;
  onClose: () => void;
}

export const CabModal: React.FC<CabModalProps> = ({
  open,
  onSelectStop,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080d]/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Island Cab Dispatch"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[86vh] overflow-y-auto rounded-2xl border border-amber-500/35 bg-[#121620] p-6 text-slate-100 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="font-mono-tabular text-xs font-semibold tracking-wider text-amber-400">
              Hyd-Anime Cab Service
            </p>
            <h2 className="font-display text-xl font-bold text-white mt-0.5">
              Select a Destination
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Our yellow cab will drive along the island avenues to pick you up and narrate Vishal’s work on the way.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cab menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 hover:bg-red-500/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CAB_STOPS.map((stop) => (
            <button
              key={stop.id}
              type="button"
              onClick={() => onSelectStop(stop)}
              className="group flex items-start justify-between gap-2 rounded-xl border border-amber-500/20 bg-white/[0.03] p-3.5 text-left hover:border-amber-400 hover:bg-amber-500/15 transition-colors cursor-pointer"
            >
              <div>
                <div className="text-sm font-semibold text-amber-100 group-hover:text-white">
                  {stop.name}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">{stop.desc}</div>
              </div>
              <Navigation className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
