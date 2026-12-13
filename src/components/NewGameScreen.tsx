import { useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Layers } from 'lucide-react';
import type { CardCategory, MixMode } from '../types';
import { getCategoryPoints, FAVORITES_CATEGORY_ID } from '../gameUtils';

interface NewGameScreenProps {
  categories: CardCategory[];
  initialSelected: string[];
  initialMixMode: MixMode;
  onStart: (selectedIds: string[], mixMode: MixMode) => void;
  onBack: () => void;
  title?: string | undefined;
}

export default function NewGameScreen({
  categories,
  initialSelected,
  initialMixMode,
  onStart,
  onBack,
  title = 'Játék',
}: NewGameScreenProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set(initialSelected));
  const [mixMode] = useState<MixMode>(initialMixMode);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAll() {
    setSelected(new Set(categories.map((c) => c.id)));
  }

  function clearAll() {
    setSelected(new Set());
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
        <h2 className="text-xl font-bold">{title}</h2>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 px-4 py-5 space-y-6">
        {/* Categories */}
        <div>
          {/* Category toggles */}
          <div className="space-y-2.5">
            {(() => {
              const groupOf = (id: string) =>
                id === FAVORITES_CATEGORY_ID ? 2 : id.startsWith('emotion_') ? 1 : 0;
              return [...categories].sort((a, b) => groupOf(a.id) - groupOf(b.id));
            })().map((cat, idx, sorted) => {
              const isSelected = selected.has(cat.id);
              const g = (id: string) => (id === FAVORITES_CATEGORY_ID ? 2 : id.startsWith('emotion_') ? 1 : 0);
              const header = idx === 0 || g(sorted[idx - 1]!.id) !== g(cat.id)
                ? ['Szöveg kártyák', 'Képes kártyák', 'Egyéb'][g(cat.id)]
                : null;
              return (
                <div key={cat.id}>
                {header && (
                  <h3 className={`text-sm font-semibold text-slate-300 uppercase tracking-wide mb-3 ${idx > 0 ? 'pt-3' : ''}`}>
                    {header}
                  </h3>
                )}
                <button
                  key={cat.id}
                  onClick={() => toggle(cat.id)}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border transition-all duration-200 active:scale-[0.98]
                    ${isSelected
                      ? 'border-transparent shadow-lg'
                      : 'border-slate-800 bg-slate-900/50 hover:bg-slate-800/50'
                    }
                  `}
                  style={
                    isSelected
                      ? { backgroundColor: cat.color + '20', borderColor: cat.color + '60', boxShadow: `0 4px 20px ${cat.color}25` }
                      : undefined
                  }
                >
                  <div
                    className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all"
                    style={{ backgroundColor: isSelected ? cat.color : '#1e293b', border: isSelected ? 'none' : `1.5px solid ${cat.color}50` }}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                  </div>
                  <Layers className="w-5 h-5 shrink-0" style={{ color: cat.color }} strokeWidth={1.5} />
                  <span className="flex-1 min-w-0 text-left text-sm font-medium text-slate-100">
                    {cat.name} ({getCategoryPoints(cat)})
                  </span>
                  <span className="text-xs text-slate-500">{cat.questions.length}</span>
                </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Select all / Clear */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={selectAll}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 text-sm font-medium text-slate-300 border border-slate-700/50 active:scale-95 transition-transform hover:bg-slate-700/80"
          >
            Összes kijelölése
          </button>
          <button
            onClick={clearAll}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 text-sm font-medium text-slate-300 border border-slate-700/50 active:scale-95 transition-transform hover:bg-slate-700/80"
          >
            Kijelölés törlése
          </button>
        </div>

        {/* Start button */}
        <button
          onClick={() => onStart(Array.from(selected), mixMode)}
          disabled={selected.size === 0}
          className={`
            w-1/2 mx-auto flex items-center justify-center gap-2 py-4 rounded-2xl font-semibold text-base transition-all active:scale-[0.97]
            ${selected.size > 0
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25'
              : 'bg-slate-800 text-slate-600 cursor-not-allowed'
            }
          `}
        >
          Játék indítása
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
