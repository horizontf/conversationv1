import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Hourglass, Info, Pencil, Shuffle, Star } from 'lucide-react';
import CardEditorSection from '@/components/CardEditorSection';
import ShellFanIcon from './ShellFanIcon';
import { BACKGROUNDS } from '@/backgrounds';
import type { CardCategory, CardMenu } from '@/types';

interface SettingsScreenProps {
  categories: CardCategory[];
  menus: CardMenu[];
  onSaveCategories: (categories: CardCategory[]) => void;
  onSaveMenus: (menus: CardMenu[]) => void;
  onBack: () => void;
  onResetData: () => void;
  drawDelay: number;
  onSaveDrawDelay: (seconds: number) => void;
  backgroundPrices: Record<string, number>;
  onSaveBackgroundPrice: (id: string, price: number) => void;
}

export default function SettingsScreen({
  categories,
  menus,
  onSaveCategories,
  onSaveMenus,
  onBack,
  drawDelay,
  onSaveDrawDelay,
  backgroundPrices,
  onSaveBackgroundPrice,
}: SettingsScreenProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  return (
    <div className="screen-enter relative min-h-screen flex flex-col safe-top safe-bottom">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-slate-800/50">
        <button
          onClick={onBack}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-800/80 text-slate-300 active:scale-90 transition-transform"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold">Beállítások</h2>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-5 space-y-6">
        {/* Info */}
        <div className="rounded-2xl bg-slate-900/50 border border-slate-800 p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center flex-shrink-0">
              <Info className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-200 mb-1">A játékról</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                A Beszélgetőkártyák egy olyan játék, amely mély beszélgetéseket indukál.
                Válassz kategóriákat, keverd a kártyákat, és oszd meg gondolataidat a többiekkel.
                A kártyákkal kagylókat gyűjthetsz, amelyekből új kártyahátlapokat válthatsz be.
                A játék állása automatikusan mentődik, így bármikor folytathatod.
              </p>
            </div>
          </div>
        </div>

        {/* Card editor section */}
        <div className="space-y-3">
          <button
            onClick={() => setEditorOpen((open) => !open)}
            className="w-full rounded-2xl bg-slate-900/50 border border-slate-800 p-5 text-left hover:border-amber-500/40 transition-colors"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center flex-shrink-0">
                <Pencil className="w-5 h-5 text-amber-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-slate-200 mb-1">Kártyaszerkesztő</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Paklik és kérdések kezelése: új pakli létrehozása, kérdések hozzáadása vagy törlése, színek módosítása.
                </p>
              </div>
              <span className={`text-slate-500 transition-transform ${editorOpen ? 'rotate-90' : ''}`}>›</span>
            </div>
          </button>

          {editorOpen && (
            <CardEditorSection
              categories={categories}
              menus={menus}
              onSave={onSaveCategories}
              onSaveMenus={onSaveMenus}
              drawDelay={drawDelay}
              onSaveDrawDelay={onSaveDrawDelay}
              backgroundPrices={backgroundPrices}
              onSaveBackgroundPrice={onSaveBackgroundPrice}
            />
          )}
        </div>

        {/* Stats / Info list */}
        <div className="space-y-3">
          <div className="rounded-2xl bg-slate-900/50 border border-slate-800 p-4">
            <h3 className="text-sm font-semibold text-slate-200 mb-3">Kezelési mód</h3>
            <div className="space-y-2 text-xs text-slate-400 leading-relaxed">
              <p><span className="text-amber-400 font-medium">Gombnyomásos keverés:</span> A kártyára koppintva automatikusan új kérdést kapsz véletlenszerűen.</p>
              <p><span className="text-amber-400 font-medium">Kézi keverés:</span> A kártyára koppintva felfordítod a kérdést. A vezérlőgombokkal lépkedhetsz a pakliban.</p>
            </div>
          </div>
          <div className="rounded-2xl bg-slate-900/50 border border-slate-800 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shuffle className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-slate-200">Keverés</h3>
            </div>
            <div className="space-y-2 text-xs text-slate-400 leading-relaxed">
              <p><span className="text-amber-400 font-medium">Ujj ikon:</span> gombnyomásra keveredik a pakli.</p>
              <p><span className="text-amber-400 font-medium">Kéz ikon:</span> a telefon rázásával keveredik a pakli.</p>
              <p>A kettő között a keverés gomb 3 másodpercig történő nyomva tartásával válthatsz.</p>
            </div>
          </div>
        </div>

        {/* Version */}
        <button
          type="button"
          onClick={() => {
            tapCountRef.current += 1;
            if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
            tapTimerRef.current = setTimeout(() => { tapCountRef.current = 0; }, 2000);
            if (tapCountRef.current >= 5) {
              tapCountRef.current = 0;
              setSecretOpen(true);
            }
          }}
          className="mx-auto block text-center text-xs text-slate-600"
        >
          Beszélgetőkártyák v1.0
        </button>
      </div>

      {secretOpen && (
        <SecretDrawDelayPanel
          delay={drawDelay}
          onChange={onSaveDrawDelay}
          backgroundPrices={backgroundPrices}
          onSaveBackgroundPrice={onSaveBackgroundPrice}
          onClose={() => setSecretOpen(false)}
        />
      )}
    </div>
  );
}

interface SecretDrawDelayPanelProps {
  delay: number;
  onChange: (seconds: number) => void;
  backgroundPrices: Record<string, number>;
  onSaveBackgroundPrice: (id: string, price: number) => void;
  onClose: () => void;
}

function SecretDrawDelayPanel({ delay, onChange, backgroundPrices, onSaveBackgroundPrice, onClose }: SecretDrawDelayPanelProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-t-3xl bg-slate-900 border-t border-slate-800 px-6 pt-6 pb-8 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center flex-shrink-0">
            <Hourglass className="w-5 h-5 text-amber-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-slate-200">Lapozási késleltetés</h3>
            <p className="text-xs text-slate-400">A lapok váltása ennyi másodpercig lesz zárolva.</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-300"
          >
            ✕
          </button>
        </div>

        <div className="text-center">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={90}
            step={1}
            value={delay}
            onChange={(e) => {
              const n = Math.round(Number(e.target.value));
              if (Number.isNaN(n)) return;
              onChange(Math.min(90, Math.max(0, n)));
            }}
            className="w-20 text-center text-3xl font-bold text-amber-400 bg-slate-800 border border-slate-700 rounded-lg"
          />
          <span className="text-sm text-slate-400 ml-1">mp</span>
        </div>

        <input
          type="range"
          min={0}
          max={90}
          step={1}
          value={delay}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full accent-amber-500"
        />

        <div className="flex justify-between text-[10px] text-slate-500">
          <span>0 mp</span>
          <span>90 mp</span>
        </div>

        <button
          onClick={onClose}
          className="w-1/4 mx-auto flex items-center justify-center py-3 rounded-2xl bg-amber-500 text-white text-sm font-semibold active:scale-[0.98] transition-transform"
        >
          Kész
        </button>

        <div className="border-t border-slate-800 pt-4 space-y-2">
          <div className="flex items-center gap-2">
            <ShellFanIcon className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-slate-200">Hátlapárak (10-100 kagyló)</h3>
          </div>
          <div className="max-h-56 overflow-y-auto no-scrollbar space-y-1.5 pr-1">
            {BACKGROUNDS.map((bg) => (
              <div key={bg.id} className="flex items-center gap-2">
                <span className="flex-1 min-w-0 text-xs text-slate-300 truncate">{bg.name}</span>
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={backgroundPrices[bg.id] ?? bg.price}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    if (Number.isFinite(value)) onSaveBackgroundPrice(bg.id, Math.min(100, Math.max(10, Math.round(value))));
                  }}
                  className="w-16 bg-slate-800 text-xs text-slate-100 px-2 py-1 rounded-lg outline-none border border-slate-700 text-right"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
