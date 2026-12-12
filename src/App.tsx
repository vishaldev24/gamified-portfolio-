import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Car,
  ChevronDown,
  ChevronUp,
  Compass,
  MapPin,
  Volume2,
  VolumeX,
  Eye,
  ShieldCheck,
} from 'lucide-react';
import { CAB_STOPS, CabStop, PORTFOLIO_DATA } from './data/portfolioData';
import {
  BubbleScreenItem,
  IslandEngine,
  MinimapSnapshot,
  TimeMode,
} from './three/IslandEngine';
import { InteractableItem, NpcInstance } from './three/models';
import { PortfolioModal } from './components/PortfolioModal';
import { DialogueBox } from './components/DialogueBox';
import { CabModal } from './components/CabModal';
import { RadarMinimap } from './components/RadarMinimap';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<IslandEngine | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const voiceEnabledRef = useRef(true);

  const [entered, setEntered] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [district, setDistrict] = useState('Inspection Gate Entrance');
  const [progress, setProgress] = useState({ discovered: 0, total: 19 });
  const [gateApproved, setGateApproved] = useState(false);
  const [showStamp, setShowStamp] = useState(false);
  const [nearest, setNearest] = useState<InteractableItem | null>(null);
  const [selectedLandmark, setSelectedLandmark] = useState<InteractableItem | null>(null);
  const [activeNpc, setActiveNpc] = useState<NpcInstance | null>(null);
  const [npcLineIndex, setNpcLineIndex] = useState(0);
  const [cabMenuOpen, setCabMenuOpen] = useState(false);
  const [cabStatus, setCabStatus] = useState<{
    state: 'idle' | 'pickup' | 'riding';
    message: string;
  }>({ state: 'idle', message: '' });

  const [timeMode, setTimeMode] = useState<TimeMode>('charcoal');
  const [driving, setDriving] = useState(false);
  const [drone, setDrone] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [showRadar, setShowRadar] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [bubbles, setBubbles] = useState<BubbleScreenItem[]>([]);
  const [minimapSnap, setMinimapSnap] = useState<MinimapSnapshot | null>(null);

  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyActiveRef = useRef(false);

  const speakText = useCallback((text: string) => {
    if (!voiceEnabledRef.current || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.rate = 1.03;
      utt.pitch = 1.04;
      window.speechSynthesis.speak(utt);
    } catch {
      // Speech synthesis unavailable
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new IslandEngine(mount, {
      onDistrictChange: (name) => setDistrict(name),
      onProgressChange: (discovered, total) => setProgress({ discovered, total }),
      onGateApproved: () => {
        setGateApproved(true);
        setShowStamp(true);
        window.setTimeout(() => setShowStamp(false), 2200);
        speakText("Inspection Gate approved. Welcome to Vishal Rathod's Portfolio Island.");
      },
      onNearestChange: (item) => setNearest(item),
      onOpenLandmark: (item) => {
        setSelectedLandmark(item);
      },
      onOpenNpc: (npc) => {
        setActiveNpc(npc);
        const startIdx = npc.lineIdx % npc.lines.length;
        setNpcLineIndex(startIdx);
        speakText(npc.lines[startIdx]);
      },
      onCabStatus: (state, message, spokenFact) => {
        setCabStatus({ state, message });
        if (spokenFact) speakText(spokenFact);
      },
      onToast: showToast,
      onBubblesUpdate: (b) => setBubbles(b),
      onMinimapUpdate: (snap) => setMinimapSnap(snap),
      onDrivingChange: (d) => setDriving(d),
      onDroneChange: (d) => setDrone(d),
      onContextLost: (lost) => setContextLost(lost),
    });

    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [showToast, speakText]);

  // Sync modal lock state to engine
  useEffect(() => {
    const anyModal = Boolean(selectedLandmark || activeNpc || cabMenuOpen || !entered);
    engineRef.current?.setModalOpen(anyModal);
  }, [selectedLandmark, activeNpc, cabMenuOpen, entered]);

  // Global keyboard shortcuts for Cab [T], Dock Collapse [H], Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedLandmark(null);
        setCabMenuOpen(false);
        if (activeNpc) {
          setActiveNpc(null);
          window.speechSynthesis?.cancel();
        }
        return;
      }
      if (!entered || selectedLandmark || activeNpc || cabMenuOpen) return;
      if (e.code === 'KeyT') setCabMenuOpen(true);
      if (e.code === 'KeyH') setDockCollapsed((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entered, selectedLandmark, activeNpc, cabMenuOpen]);

  const handleEnterIsland = () => {
    setEntered(true);
    showToast('Walk forward (W) through the Inspection Gate, press E to talk, or T for a Cab.');
    speakText("Welcome to Vishal Rathod's Portfolio Island. Walk through the Inspection Gate or call a cab anytime.");
  };

  const handleToggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    voiceEnabledRef.current = next;
    if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const handleTimeChange = (mode: TimeMode) => {
    setTimeMode(mode);
    engineRef.current?.setTimeOfDay(mode);
  };

  const handleSelectCabStop = (stop: CabStop) => {
    setCabMenuOpen(false);
    engineRef.current?.dispatchCab(stop);
    showToast(`Hyd-Anime Cab dispatched for ${stop.name}`);
  };

  const handleNextNpcLine = () => {
    if (!activeNpc) return;
    const nextIdx = (npcLineIndex + 1) % activeNpc.lines.length;
    activeNpc.lineIdx = nextIdx;
    setNpcLineIndex(nextIdx);
    speakText(activeNpc.lines[nextIdx]);
  };

  const handleReplayNpc = () => {
    if (!activeNpc) return;
    speakText(activeNpc.lines[npcLineIndex % activeNpc.lines.length]);
  };

  const handleCloseNpc = () => {
    setActiveNpc(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const updateTouchJoy = (clientX: number, clientY: number) => {
    const base = joyBaseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const max = 34;
    const dist = Math.min(Math.hypot(dx, dy), max);
    const ang = Math.atan2(dy, dx);
    const nx = Math.cos(ang) * dist;
    const ny = Math.sin(ang) * dist;
    setJoyKnob({ x: nx, y: ny });
    engineRef.current?.setJoyVec(nx / max, ny / max);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#090b12] text-slate-50">
      {/* Isolated WebGL Canvas Mount */}
      <div ref={canvasMountRef} className="fixed inset-0 z-0" />

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b12]/95 p-6 text-center">
          <div className="max-w-md rounded-2xl border border-amber-500/40 bg-[#121620] p-6">
            <h2 className="font-display text-xl font-bold text-white">
              3D Graphics Context Interrupted
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Your browser paused WebGL rendering. Reload the page or restore GPU acceleration to continue exploring Vishal Rathod’s island.
            </p>
          </div>
        </div>
      )}

      {/* Ambient Floating NPC Speech Bubbles */}
      {entered && !selectedLandmark && !activeNpc && (
        <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
          {bubbles.map((b) => (
            <div
              key={b.id}
              style={{ left: `${b.x}px`, top: `${b.y}px` }}
              className="absolute -translate-x-1/2 -translate-y-full max-w-[235px] rounded-xl border border-amber-400/70 bg-[#0e111a]/95 px-3 py-2 text-[11px] leading-snug text-amber-50 shadow-xl"
            >
              <div className="font-semibold text-sky-300 mb-0.5">{b.name}</div>
              <div>{b.text}</div>
            </div>
          ))}
        </div>
      )}

      {/* Minimal Top-Left Identity & District HUD (Clean, static status indicators) */}
      <div className="pointer-events-none fixed top-4 left-4 z-20 flex flex-col gap-2 max-w-[320px]">
        <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-amber-500/25 bg-[#0e1119]/90 px-3.5 py-2.5 shadow-lg">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500 font-display text-sm font-extrabold text-slate-950">
            VR
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-sm font-bold leading-tight text-white truncate">
              {PORTFOLIO_DATA.owner.name}
            </h1>
            <p className="text-[11px] font-medium text-amber-300 truncate">
              Associate Product Designer
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0e1119]/88 px-3.5 py-2 text-xs shadow-lg">
          <span className="flex items-center gap-1.5 font-medium text-slate-100 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span className="truncate">{district}</span>
          </span>
          <span className="font-mono-tabular shrink-0 text-[11px] font-bold text-sky-300">
            {progress.discovered}/{progress.total}
          </span>
        </div>

        <div
          className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-1.5 font-mono-tabular text-[11px] shadow-lg ${
            gateApproved
              ? 'border-emerald-500/50 bg-emerald-950/85 text-emerald-200'
              : 'border-white/10 bg-[#0e1119]/88 text-slate-300'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            Inspection Gate
          </span>
          <span className="font-bold">{gateApproved ? 'Approved' : 'Pending'}</span>
        </div>
      </div>

      {/* Top-Right Radar Minimap (Toggleable) */}
      {showRadar && (
        <div className="fixed top-4 right-4 z-20 hidden sm:block">
          <RadarMinimap
            snapshot={minimapSnap}
            onWarp={(x, z) => engineRef.current?.warpTo(x, z, 'Radar Point')}
          />
        </div>
      )}

      {/* Cab En-Route / Riding Status Banner */}
      {cabStatus.state !== 'idle' && (
        <div className="fixed top-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-amber-400/70 bg-[#10141e]/95 px-4 py-2.5 text-xs font-medium text-amber-50 shadow-2xl max-w-[min(640px,92vw)]">
          <Car className="h-4 w-4 shrink-0 text-amber-400" />
          <span className="truncate">{cabStatus.message}</span>
          <button
            type="button"
            onClick={() => engineRef.current?.finishCabNow()}
            className="shrink-0 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-400 cursor-pointer whitespace-nowrap"
          >
            Arrive Now
          </button>
        </div>
      )}

      {/* Inspection Gate Approved Stamp */}
      <div
        className={`pointer-events-none fixed top-1/3 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 rounded-xl border-4 border-emerald-400 bg-emerald-950/90 px-7 py-3.5 font-mono-tabular text-lg md:text-2xl font-extrabold tracking-widest text-emerald-200 shadow-2xl transition-all duration-300 ${
          showStamp ? 'opacity-100 scale-100 -rotate-3' : 'opacity-0 scale-110 -rotate-6'
        }`}
      >
        INSPECTION GATE · APPROVED
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="pointer-events-none fixed top-20 left-1/2 z-30 -translate-x-1/2 rounded-xl border border-amber-400/50 bg-[#121620]/95 px-4 py-2 text-xs font-semibold text-amber-100 shadow-xl">
          {toast}
        </div>
      )}

      {/* Proximity Interaction Prompt */}
      {entered && nearest && !selectedLandmark && !activeNpc && cabStatus.state === 'idle' && (
        <button
          type="button"
          onClick={() => engineRef.current?.triggerInteract()}
          className="fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-amber-400/70 bg-[#10141e]/95 px-4 py-2 text-xs md:text-sm font-semibold text-white shadow-2xl hover:bg-amber-500/20 transition-colors cursor-pointer whitespace-nowrap"
        >
          <span className="rounded-md bg-amber-500 px-2 py-0.5 font-mono-tabular text-xs font-bold text-slate-950">
            E
          </span>
          <span>
            {nearest.kind === 'npc'
              ? `Talk to ${nearest.title}`
              : `Inspect ${nearest.title}`}
          </span>
        </button>
      )}

      {/* Mobile Touch Joystick */}
      {entered && (
        <div className="fixed bottom-20 left-4 z-20 md:hidden">
          <div
            ref={joyBaseRef}
            onTouchStart={(e) => {
              joyActiveRef.current = true;
              updateTouchJoy(e.touches[0].clientX, e.touches[0].clientY);
            }}
            onTouchMove={(e) => {
              if (joyActiveRef.current) {
                updateTouchJoy(e.touches[0].clientX, e.touches[0].clientY);
              }
            }}
            onTouchEnd={() => {
              joyActiveRef.current = false;
              setJoyKnob({ x: 0, y: 0 });
              engineRef.current?.setJoyVec(0, 0);
            }}
            className="relative h-24 w-24 rounded-full border border-amber-500/40 bg-[#0e1119]/80 touch-none"
          >
            <div
              style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
              className="pointer-events-none absolute top-7 left-7 h-10 w-10 rounded-full bg-amber-500/90"
            />
          </div>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero Center Occlusion) */}
      <div className="fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center max-w-[96vw]">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-amber-500/30 bg-[#0e1119]/92 px-3 py-1 text-[11px] font-semibold text-amber-200 hover:text-white cursor-pointer whitespace-nowrap"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              Show Controls [H]
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              Hide Controls [H]
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-amber-500/30 bg-[#0e1119]/92 px-3 py-2 shadow-2xl">
            <button
              type="button"
              onClick={() => setCabMenuOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Car className="h-3.5 w-3.5" />
              Call Cab [T]
            </button>

            <button
              type="button"
              onClick={handleToggleVoice}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                voiceOn
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                  : 'border-white/15 bg-white/5 text-slate-300'
              }`}
            >
              {voiceOn ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              Voice {voiceOn ? 'On' : 'Off'}
            </button>

            <div className="flex items-center rounded-xl border border-white/10 bg-black/30 p-0.5">
              {(
                [
                  ['charcoal', 'Charcoal'],
                  ['sunset', 'Dusk'],
                  ['day', 'Day'],
                ] as Array<[TimeMode, string]>
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleTimeChange(mode)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    timeMode === mode
                      ? 'bg-amber-500/25 text-amber-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => engineRef.current?.toggleCruiser()}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                driving
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              Cruiser [F]
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.toggleDrone()}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                drone
                  ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Drone [C]
            </button>

            <button
              type="button"
              onClick={() => setShowRadar((v) => !v)}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                showRadar
                  ? 'border-amber-400/50 bg-amber-500/15 text-amber-100'
                  : 'border-white/15 bg-white/5 text-slate-300'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              Radar
            </button>

            <span className="hidden lg:inline-block pl-1 font-mono-tabular text-[11px] text-slate-400 whitespace-nowrap">
              WASD Move · Space Jump · E Interact
            </span>
          </div>
        )}
      </div>

      {/* Entry Screen */}
      {!entered && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b12]/95 p-6 text-center">
          <div className="max-w-xl space-y-5 rounded-2xl border border-amber-500/35 bg-[#111520] p-8 shadow-2xl">
            <p className="font-mono-tabular text-xs font-semibold tracking-widest text-amber-400">
              Hyderabad Blueprint · Anime Coastal Island
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Vishal Rathod
            </h2>
            <p className="text-sm font-medium text-amber-200">
              Associate Product Designer (UI/UX, Design Systems, Accessibility)
            </p>
            <p className="text-sm leading-relaxed text-slate-300">
              {PORTFOLIO_DATA.owner.bio}
            </p>
            <p className="font-mono-tabular text-xs text-slate-400">
              8 Voiced Anime NPCs · 3 Concept Projects · Decision Log · Edge Case Tunnel · Career Metro · Hyd-Anime Cab
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleEnterIsland}
                className="rounded-xl bg-amber-500 px-7 py-3.5 font-display text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer shadow-lg"
              >
                Enter the Island
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals & NPC Dialogue */}
      <PortfolioModal
        item={selectedLandmark}
        onClose={() => setSelectedLandmark(null)}
        onToast={showToast}
      />

      <DialogueBox
        npc={activeNpc}
        lineIndex={npcLineIndex}
        onNext={handleNextNpcLine}
        onReplay={handleReplayNpc}
        onClose={handleCloseNpc}
      />

      <CabModal
        open={cabMenuOpen}
        onSelectStop={handleSelectCabStop}
        onClose={() => setCabMenuOpen(false)}
      />

      {/* Hidden reference check to ensure CAB_STOPS stays actively wired */}
      <span className="sr-only">{CAB_STOPS.length} cab stops available</span>
    </div>
  );
}
