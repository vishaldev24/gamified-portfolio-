import React from 'react';
import { Volume2, ArrowRight, X } from 'lucide-react';
import { NpcInstance } from '../three/models';

interface DialogueBoxProps {
  npc: NpcInstance | null;
  lineIndex: number;
  onNext: () => void;
  onReplay: () => void;
  onClose: () => void;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({
  npc,
  lineIndex,
  onNext,
  onReplay,
  onClose,
}) => {
  if (!npc) return null;
  const line = npc.lines[lineIndex % npc.lines.length];

  return (
    <div
      className="fixed bottom-24 left-1/2 z-40 w-[min(680px,calc(100vw-24px))] -translate-x-1/2 rounded-2xl border-2 border-amber-500/80 bg-[#10141e]/95 p-5 text-slate-100 shadow-2xl"
      role="dialog"
      aria-label={`Dialogue with ${npc.name}`}
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display font-bold text-slate-950 text-sm"
            style={{ backgroundColor: npc.color }}
          >
            {npc.initials}
          </div>
          <div>
            <div className="font-display text-base font-bold text-amber-100">
              {npc.name}
            </div>
            <div className="font-mono-tabular text-xs text-sky-300">
              {npc.role} · Line {(lineIndex % npc.lines.length) + 1}/{npc.lines.length}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialogue"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 hover:bg-red-500/20 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="text-sm md:text-[15px] leading-relaxed text-slate-100 min-h-[46px] mb-4">
        {line}
      </p>

      <div className="flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer whitespace-nowrap"
        >
          <Volume2 className="h-3.5 w-3.5" />
          Replay Voice
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer whitespace-nowrap"
        >
          Next Line
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
