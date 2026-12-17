import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Eye, Image, Lock, Sparkles } from 'lucide-react';
import ShellFanIcon from './ShellFanIcon';
import { BACKGROUNDS } from '@/backgrounds';
import { loadRevealedBackgrounds, saveRevealedBackgrounds } from '@/storage';
import type { BackgroundItem } from '@/types';

const PIXEL_W = 12;
const PIXEL_H = 16;

function drawGradient(ctx: CanvasRenderingContext2D, css: string) {
  const angleMatch = css.match(/(-?\d+(?:\.\d+)?)deg/);
  const stops = Array.from(css.matchAll(/(#[0-9a-fA-F]{3,8})(?:\s+(\d+(?:\.\d+)?)%)?/g));
  if (stops.length < 2) return;
  const positions: (number | null)[] = stops.map((s) => (s[2] !== undefined ? Number(s[2]) : null));
  positions[0] = positions[0] ?? 0;
  positions[positions.length - 1] = positions[positions.length - 1] ?? 100;
  for (let i = 1; i < positions.length - 1; i++) {
    if (positions[i] !== null) continue;
    let next = i + 1;
    while (positions[next] === null) next++;
    const prevPos = positions[i - 1] as number;
    const nextPos = positions[next] as number;
    positions[i] = prevPos + ((nextPos - prevPos) / (next - (i - 1))) * 1;
  }
  const angle = ((angleMatch ? Number(angleMatch[1]) : 180) * Math.PI) / 180;
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const length = Math.abs(PIXEL_W * dx) + Math.abs(PIXEL_H * dy);
  const cx = PIXEL_W / 2;
  const cy = PIXEL_H / 2;
  const gradient = ctx.createLinearGradient(cx - (dx * length) / 2, cy - (dy * length) / 2, cx + (dx * length) / 2, cy + (dy * length) / 2);
  stops.forEach((s, i) => {
    const color = s[1];
    if (color) gradient.addColorStop(Math.min(1, Math.max(0, (positions[i] as number) / 100)), color);
  });
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, PIXEL_W, PIXEL_H);
}

function PixelatedPreview({ item }: { item: BackgroundItem }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, PIXEL_W, PIXEL_H);
    if (item.kind !== 'photo') {
      drawGradient(ctx, item.css);
      return;
    }
    const src = item.css.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
    if (!src) return;
    let cancelled = false;
    const img = new window.Image();
    img.onload = () => {
      if (cancelled) return;
      const ratio = PIXEL_W / PIXEL_H;
      let sw = img.naturalWidth;
      let sh = sw / ratio;
      if (sh > img.naturalHeight) {
        sh = img.naturalHeight;
        sw = sh * ratio;
      }
      const sx = (img.naturalWidth - sw) / 2;
      const sy = (img.naturalHeight - sh) / 2;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, PIXEL_W, PIXEL_H);
    };
    img.src = src;
    return () => {
      cancelled = true;
      img.onload = null;
    };
  }, [item.css, item.kind]);

  return (
    <canvas
      ref={canvasRef}
      width={PIXEL_W}
      height={PIXEL_H}
      className="absolute inset-0 w-full h-full"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

interface BackgroundsScreenProps {
  points: number;
  ownedIds: string[];
  activeId: string | null;
  onBuy: (item: BackgroundItem, priceOverride?: number) => void;
  onSelect: (id: string | null) => void;
  onBack: () => void;
  prices: Record<string, number>;
}

export default function BackgroundsScreen({ points, ownedIds, activeId, onBuy, onSelect, onBack, prices }: BackgroundsScreenProps) {
  const [flash, setFlash] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  useEffect(() => {
    setRevealedIds(loadRevealedBackgrounds());
  }, []);

  function handleReveal(id: string) {
    if (revealedIds.includes(id)) return;
    const next = [...revealedIds, id];
    setRevealedIds(next);
    saveRevealedBackgrounds(next);
  }

  function handleBuy(item: BackgroundItem) {
    const owned = ownedIds.includes(item.id);
    if (!owned && !revealedIds.includes(item.id)) return;
    if (!owned && points < item.price) {
      setFlash(item.id);
      setTimeout(() => setFlash(null), 1200);
      return;
    }
    if (!owned) onBuy(item);
    onSelect(item.id);
  }

  return (
    <div className="screen-enter app-screen relative flex flex-col safe-top safe-bottom">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-slate-800/50">
        <button
          onClick={onBack}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-800/80 text-slate-300 active:scale-90 transition-transform"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold flex-1">Bolt</h2>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30">
          <ShellFanIcon className="w-4 h-4 text-amber-400" />
          <span className="text-sm font-bold text-amber-400">{points}</span>
        </div>
      </div>

      <div className="flex-1 min-w-0 px-4 py-5">
        <div className="flex items-start gap-2 mb-4 text-xs text-slate-500 leading-relaxed">
          <Sparkles className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-amber-400/70" />
          <p>A kártyákkal gyűjtött kagylókért új hátlapokat válthatsz be. A megvett hátlap bármikor újra kiválasztható.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Always-present original (default) card back option */}
          <div
            className={`rounded-2xl overflow-hidden border transition-all ${activeId === null ? 'border-amber-400 ring-2 ring-amber-400/40' : 'border-slate-700'}`}
          >
            <div className="relative aspect-[3/4] flex items-center justify-center" style={{ backgroundColor: '#94a3b8' }}>
              <svg className="absolute inset-0 w-full h-full opacity-[0.18]" viewBox="0 0 200 280" fill="none" preserveAspectRatio="xMidYMid meet">
                {[90, 70, 50, 30, 10].map((r) => <circle key={r} cx="100" cy="140" r={r} stroke="#7a5200" strokeWidth="2" />)}
                <path d="M20 60 Q100 20 180 60" stroke="#7a5200" strokeWidth="1.5" fill="none" />
                <path d="M20 220 Q100 260 180 220" stroke="#7a5200" strokeWidth="1.5" fill="none" />
                <path d="M40 40 L160 40" stroke="#7a5200" strokeWidth="1" />
                <path d="M40 240 L160 240" stroke="#7a5200" strokeWidth="1" />
              </svg>
              {activeId === null && (
                <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-md bg-amber-400 text-[10px] font-semibold text-slate-900">
                  Aktív
                </span>
              )}
            </div>
            <div className="p-2.5 bg-slate-900/80 space-y-2">
              <span className="text-xs font-medium text-slate-200 truncate block">Alap (eringi eredeti)</span>
              <button
                onClick={() => onSelect(null)}
                className="w-full py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-all active:scale-95 bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700"
              >
                <><Check className="w-3 h-3" /> Kiválaszt</>
              </button>
            </div>
          </div>
          {BACKGROUNDS.map((rawItem) => {
            const item: BackgroundItem = { ...rawItem, price: prices[rawItem.id] ?? rawItem.price };
            const owned = ownedIds.includes(item.id);
            const isActive = activeId === item.id;
            const affordable = points >= item.price;
            const revealed = revealedIds.includes(item.id);
            const showFull = owned || revealed;
            const showPixelated = !showFull && affordable;
            const canBuy = affordable && revealed;
            return (
              <div
                key={item.id}
                className={`rounded-2xl overflow-hidden border transition-all ${isActive ? 'border-amber-400 ring-2 ring-amber-400/40' : owned ? 'border-slate-700' : 'border-slate-800'}`}
              >
                <div className="relative aspect-[3/4] bg-slate-900">
                  {showFull ? (
                    <div
                      className="absolute inset-0 bg-cover bg-center"
                      style={
                        item.kind === 'photo'
                          ? { backgroundImage: item.css }
                          : { background: item.css }
                      }
                    >
                      {item.kind === 'cartoon' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Image className="w-8 h-8 text-white/30" />
                        </div>
                      )}
                    </div>
                  ) : showPixelated ? (
                    <>
                      <PixelatedPreview item={item} />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <button
                          onClick={() => handleReveal(item.id)}
                          className="px-3 py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-all active:scale-95 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25"
                        >
                          <Eye className="w-3 h-3" /> Felfedés
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Lock className="w-8 h-8 text-white/30" />
                    </div>
                  )}
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-black/60 text-[10px] font-semibold text-white flex items-center gap-0.5">
                    <ShellFanIcon className="w-2.5 h-2.5 text-amber-300" /> {item.price}
                  </span>
                  {isActive && (
                    <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-md bg-amber-400 text-[10px] font-semibold text-slate-900">
                      Aktív
                    </span>
                  )}
                </div>
                <div className="p-2.5 bg-slate-900/80 space-y-2">
                  <span className="text-xs font-medium text-slate-200 truncate block">{item.name}</span>
                  <button
                    onClick={() => handleBuy(item)}
                    disabled={!owned && !canBuy}
                    className={`
                      w-full py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-all active:scale-95
                      ${isActive
                        ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                        : owned
                        ? 'bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700'
                        : canBuy
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25'
                        : 'bg-slate-800/50 text-slate-600 cursor-not-allowed'
                      }
                      ${flash === item.id && !owned ? 'ring-2 ring-rose-500' : ''}
                    `}
                  >
                    {owned ? (
                      <><Check className="w-3 h-3" /> Kiválaszt</>
                    ) : (
                      <>{item.price} beváltás</>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
