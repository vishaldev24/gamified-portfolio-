import React, { useEffect, useRef } from 'react';
import { MinimapSnapshot } from '../three/IslandEngine';

interface RadarMinimapProps {
  snapshot: MinimapSnapshot | null;
  onWarp: (x: number, z: number) => void;
}

export const RadarMinimap: React.FC<RadarMinimapProps> = ({ snapshot, onWarp }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !snapshot) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#090b12';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#161b26';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.43, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,158,11,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const toMap = (v: number) => (v / 95 + 1) * 0.5 * w;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.strokeRect(
      toMap(-42),
      toMap(-40),
      toMap(42) - toMap(-42),
      toMap(40) - toMap(-40)
    );
    ctx.beginPath();
    ctx.moveTo(toMap(0), toMap(-42));
    ctx.lineTo(toMap(0), toMap(48));
    ctx.moveTo(toMap(-42), toMap(0));
    ctx.lineTo(toMap(42), toMap(0));
    ctx.stroke();

    for (const pin of snapshot.pins) {
      ctx.fillStyle =
        pin.kind === 'npc' ? '#ec4899' : pin.discovered ? '#10b981' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(toMap(pin.x), toMap(pin.z), pin.kind === 'npc' ? 2.5 : 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#fde047';
    ctx.fillRect(toMap(snapshot.cabX) - 3, toMap(snapshot.cabZ) - 3, 6, 6);

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(toMap(snapshot.playerX), toMap(snapshot.playerZ), 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }, [snapshot]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const nz = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    onWarp(nx * 78, nz * 78);
  };

  return (
    <div className="rounded-xl border border-amber-500/25 bg-[#0e1119]/90 p-2 shadow-xl">
      <canvas
        ref={canvasRef}
        width={156}
        height={156}
        onClick={handleClick}
        title="Click anywhere on radar to fast-travel"
        className="block rounded-lg cursor-crosshair"
      />
      <div className="mt-1 text-center font-mono-tabular text-[10px] text-slate-400">
        Radar (Click to Warp)
      </div>
    </div>
  );
};
