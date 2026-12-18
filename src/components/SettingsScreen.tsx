import { useEffect, useState } from 'react';
import { ArrowLeft, Info, Pencil, Shuffle, Star } from 'lucide-react';
import CardEditorSection from '@/components/CardEditorSection';
import type { CardCategory, CardMenu } from '@/types';
import { loadFeedbackSettings, saveFeedbackSettings } from '@/storage';

interface SettingsScreenProps {
  categories: CardCategory[];
  favorites: CardCategory;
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
  favorites,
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
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedback, setFeedback] = useState({ vibrations: true, pageSounds: true });
  useEffect(() => { setFeedback(loadFeedbackSettings()); }, []);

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
        <h2 className="text-xl font-bold">Műhely</h2>
      </div>

      <div className="flex-1 min-w-0 px-4 py-5 space-y-6">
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

        <div className="space-y-3">
          <button
            onClick={() => setFavoritesOpen((open) => !open)}
            aria-expanded={favoritesOpen}
            className="w-full rounded-2xl bg-slate-900/50 border border-slate-800 p-5 text-left hover:border-amber-500/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
                <Star className="w-5 h-5 text-amber-400" />
              </div>
              <h3 className="flex-1 text-sm font-semibold text-slate-200">Kedvencek</h3>
              <span className="text-xs text-slate-400">{favorites.questions.length}</span>
              <span className={`text-slate-500 transition-transform ${favoritesOpen ? 'rotate-90' : ''}`}>›</span>
            </div>
          </button>
          {favoritesOpen && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
              {favorites.questions.length === 0 ? (
                <p className="text-sm text-slate-400">Még nincsenek kedvenc kártyák.</p>
              ) : (
                <ol className="list-decimal pl-5 space-y-3 text-sm text-slate-300">
                  {favorites.questions.map((question, index) => <li key={index} className="whitespace-pre-wrap break-words">{question}</li>)}
                </ol>
              )}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <button
            onClick={() => setFeedbackOpen((open) => !open)}
            aria-expanded={feedbackOpen}
            className="w-full rounded-2xl bg-slate-900/50 border border-slate-800 p-5 text-left text-sm font-semibold text-slate-200"
          >Rezgés és lapozó hang</button>
          {feedbackOpen && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4 space-y-4">
              <label className="flex items-center justify-between gap-3 text-sm text-slate-300">
                Rezgések
                <input type="checkbox" checked={feedback.vibrations} onChange={(event) => {
                  const next = { ...feedback, vibrations: event.target.checked };
                  setFeedback(next);
                  saveFeedbackSettings(next);
                }} />
              </label>
              <label className="flex items-center justify-between gap-3 text-sm text-slate-300">
                Lapozó hangok
                <input type="checkbox" checked={feedback.pageSounds} onChange={(event) => {
                  const next = { ...feedback, pageSounds: event.target.checked };
                  setFeedback(next);
                  saveFeedbackSettings(next);
                }} />
              </label>
            </div>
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
        <p className="mx-auto block text-center text-xs text-slate-600">Beszélgetőkártyák v1.0</p>
      </div>

    </div>
  );
}

