import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2, Check, X, ChevronDown, ChevronRight, Pencil, FolderPlus, Layers, FolderOpen, Hourglass, Star, Copy } from 'lucide-react';
import type { CardCategory, CardMenu } from '@/types';
import { getQuestionPoints, getCategoryPoints } from '@/gameUtils';
import { BACKGROUNDS } from '@/backgrounds';
import ShellFanIcon from './ShellFanIcon';

interface CardEditorSectionProps {
  categories: CardCategory[];
  menus: CardMenu[];
  onSave: (categories: CardCategory[]) => void;
  onSaveMenus: (menus: CardMenu[]) => void;
  drawDelay: number;
  onSaveDrawDelay: (seconds: number) => void;
  backgroundPrices: Record<string, number>;
  onSaveBackgroundPrice: (id: string, price: number) => void;
}

const COLOR_OPTIONS = [
  '#ef4444', '#f97316', '#eab308', '#84cc16',
  '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6',
  '#6366f1', '#a855f7', '#d946ef', '#ec4899',
];

interface CategoryCardProps {
  cat: CardCategory;
  menuName?: string | undefined;
  advancedUnlocked: boolean;
  localMenus: CardMenu[];
  expanded: boolean;
  isEditing: boolean;
  editCatName: string;
  editCatColor: string;
  editCatMenuId: string;
  newQuestionText: string;
  secretUnlocked: boolean;
  onToggleExpand: () => void;
  onStartEdit: () => void;
  onEditNameChange: (value: string) => void;
  onEditColorChange: (value: string) => void;
  onEditMenuChange: (value: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onDelete: () => void;
  onDeleteQuestion: (idx: number) => void;
  onUpdateQuestion: (idx: number, text: string) => void;
  onNewQuestionChange: (value: string) => void;
  onAddQuestion: () => void;
  onQuestionPointsChange: (idx: number, points: number) => void;
}

function CategoryCard(props: CategoryCardProps) {
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const { cat, menuName, expanded, isEditing } = props;
  return (
    <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-900/50">
      <div className="flex items-center gap-3 px-4 py-3 cursor-pointer" onClick={props.onToggleExpand}>
        <div className="w-5 h-5 rounded-md flex-shrink-0" style={{ backgroundColor: cat.color }} />
        {isEditing ? (
          <div className="flex-1 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <input value={props.editCatName} onChange={(e) => props.onEditNameChange(e.target.value)} className="flex-1 min-w-0 bg-slate-800 text-sm text-slate-100 px-3 py-1.5 rounded-lg outline-none border border-slate-700" />
            <button onClick={props.onSaveEdit} className="w-8 h-8 flex items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400"><Check className="w-4 h-4" /></button>
            <button onClick={props.onCancelEdit} className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800 text-slate-400"><X className="w-4 h-4" /></button>
          </div>
        ) : (
          <>
            <div className="flex-1 min-w-0">
              <span className="block text-sm font-medium text-slate-100 truncate">
                {cat.name} ({getCategoryPoints(cat)})
              </span>
              <span className="block text-xs text-slate-600 truncate">
                {menuName ? `${menuName} · ` : ''}{cat.questions.length} kérdés
              </span>
            </div>
            <button onClick={(e) => { e.stopPropagation(); props.onStartEdit(); }} className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-300"><Pencil className="w-3.5 h-3.5" /></button>
            <button onClick={(e) => { e.stopPropagation(); props.onDelete(); }} className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
            {expanded ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
          </>
        )}
      </div>

      {isEditing && (
        <div className="px-4 pb-3 space-y-3">
          <div className="flex flex-wrap gap-2">
            {COLOR_OPTIONS.map((color) => <button key={color} onClick={() => props.onEditColorChange(color)} className={`w-7 h-7 rounded-lg transition-all ${props.editCatColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110' : ''}`} style={{ backgroundColor: color }} />)}
          </div>
          {props.advancedUnlocked && (
            <select value={props.editCatMenuId} onChange={(e) => props.onEditMenuChange(e.target.value)} className="w-full bg-slate-800 text-sm text-slate-200 px-3 py-2 rounded-xl border border-slate-700 outline-none">
              <option value="">Nincs menüponthoz rendelve</option>
              {props.localMenus.map((menu) => <option key={menu.id} value={menu.id}>{menu.name}</option>)}
            </select>
          )}
        </div>
      )}

      {expanded && (
        <div className="border-t border-slate-800 px-4 py-3 space-y-2">
          {cat.questions.map((q, idx) => (
            <div key={idx} className="flex items-start gap-2 group">
              <span className="text-xs text-slate-600 mt-1.5 w-5 flex-shrink-0">{idx + 1}.</span>
              <div className="flex-1 min-w-0">
                {editIdx === idx ? (
                  <textarea
                    autoFocus
                    value={editText}
                    ref={(el) => { if (el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px`; } }}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full resize-none overflow-hidden bg-slate-800 text-sm text-slate-100 px-3 py-2 rounded-xl outline-none border border-slate-700"
                  />
                ) : (
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap break-words">{q}</p>
                )}
                {props.secretUnlocked && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-slate-500">Pont:</span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => props.onQuestionPointsChange(idx, n)}
                        className={`w-5 h-5 rounded-md text-[10px] flex items-center justify-center border transition-all ${
                          getQuestionPoints(cat, idx) === n
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-transparent shadow shadow-amber-500/25'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {editIdx === idx ? (
                <>
                  <button onClick={() => { props.onUpdateQuestion(idx, editText); setEditIdx(null); }} className="w-6 h-6 flex items-center justify-center rounded-lg text-emerald-400 flex-shrink-0 mt-0.5"><Check className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setEditIdx(null)} className="w-6 h-6 flex items-center justify-center rounded-lg text-slate-500 flex-shrink-0 mt-0.5"><X className="w-3.5 h-3.5" /></button>
                </>
              ) : (
                <button onClick={() => { setEditIdx(idx); setEditText(q); }} className="w-6 h-6 flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-300 flex-shrink-0 mt-0.5"><Pencil className="w-3.5 h-3.5" /></button>
              )}
              <button onClick={() => props.onDeleteQuestion(idx)} className="w-6 h-6 flex items-center justify-center rounded-lg text-slate-600 hover:text-rose-400 flex-shrink-0 mt-0.5"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          ))}
          <div className="flex flex-col items-center gap-2 pt-2">
            <textarea ref={(el) => { if (el && !props.newQuestionText) el.style.height = 'auto'; }} value={props.newQuestionText} rows={1} onChange={(e) => { props.onNewQuestionChange(e.target.value); e.target.style.height = 'auto'; e.target.style.height = `${e.target.scrollHeight}px`; }} placeholder="Új kártya szövege..." className="w-full resize-none overflow-hidden bg-slate-800 text-sm text-slate-100 px-3 py-2 rounded-xl outline-none border border-slate-700 placeholder:text-slate-600" />
            <button onClick={props.onAddQuestion} className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 text-sm font-semibold active:scale-95 transition-transform">Mentés</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CardEditorSection({ categories, menus, onSave, onSaveMenus, drawDelay, onSaveDrawDelay, backgroundPrices, onSaveBackgroundPrice }: CardEditorSectionProps) {
  const [localCategories, setLocalCategories] = useState<CardCategory[]>(categories);
  const [localMenus, setLocalMenus] = useState<CardMenu[]>(menus);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState(COLOR_OPTIONS[0]);
  const [newCatMenuId, setNewCatMenuId] = useState('');
  const [newQuestionInputs, setNewQuestionInputs] = useState<Record<string, string>>({});
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatColor, setEditCatColor] = useState('');
  const [editCatMenuId, setEditCatMenuId] = useState('');
  const [categoryTapCount, setCategoryTapCount] = useState(0);
  const [advancedUnlocked, setAdvancedUnlocked] = useState(false);
  const [newMenuName, setNewMenuName] = useState('');
  const [newMenuColor, setNewMenuColor] = useState(COLOR_OPTIONS[1]);
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [editMenuName, setEditMenuName] = useState('');
  const [copiedFlash, setCopiedFlash] = useState(false);
  const [copyIds, setCopyIds] = useState<Set<string>>(new Set());
  const firstRun = useRef(true);
  const [newCatPoints, setNewCatPoints] = useState(1);

  const groupedCategories = localMenus
    .map((menu) => ({ menu, cats: localCategories.filter((c) => c.menuId === menu.id) }))
    .filter((group) => group.cats.length > 0);
  const unassignedCats = localCategories.filter((c) => !c.menuId || !localMenus.some((menu) => menu.id === c.menuId));

  function toggleExpand(id: string) {
    setExpandedId(expandedId === id ? null : id);
  }

  function addQuestion(catId: string) {
    const text = newQuestionInputs[catId]?.trim();
    if (!text) return;
    const next = localCategories.map((c) => {
      if (c.id !== catId) return c;
      const qp = [...(c.questionPoints ?? [])];
      while (qp.length < c.questions.length) qp.push(1);
      qp.push(newCatPoints);
      return { ...c, questions: [...c.questions, text], questionPoints: qp };
    });
    setLocalCategories(next);
    onSave(next);
    setNewQuestionInputs((prev) => ({ ...prev, [catId]: '' }));
  }

  function updateQuestion(catId: string, idx: number, text: string) {
    const t = text.trim();
    if (!t) return;
    const next = localCategories.map((c) => c.id === catId ? { ...c, questions: c.questions.map((q, i) => i === idx ? t : q) } : c);
    setLocalCategories(next);
    onSave(next);
  }

  function deleteQuestion(catId: string, idx: number) {
    setLocalCategories((prev) => prev.map((c) => c.id === catId ? { ...c, questions: c.questions.filter((_, i) => i !== idx) } : c));
  }

  function handleNewCategoryClick() {
    const nextCount = categoryTapCount + 1;
    setCategoryTapCount(nextCount);
    if (nextCount >= 7) setAdvancedUnlocked(true);
    setShowNewCategory(true);
  }

  function addCategory() {
    const name = newCatName.trim();
    if (!name) return;
    const id = 'cat_' + Date.now();
    setLocalCategories((prev) => [...prev, { id, name, color: newCatColor as string, questions: [], questionPoints: [], ...(newCatMenuId ? { menuId: newCatMenuId } : {}) }]);
    if (newCatMenuId) {
      setLocalMenus((prev) => prev.map((menu) => menu.id === newCatMenuId ? { ...menu, categoryIds: [...menu.categoryIds, id] } : menu));
    }
    setNewCatName('');
    setNewCatColor(COLOR_OPTIONS[0]);
    setNewCatMenuId('');
    setExpandedId(id);
  }

  function changeQuestionPoints(catId: string, idx: number, points: number) {
    setLocalCategories((prev) => prev.map((c) => {
      if (c.id !== catId) return c;
      const qp = [...(c.questionPoints ?? [])];
      while (qp.length < c.questions.length) qp.push(1);
      qp[idx] = points;
      return { ...c, questionPoints: qp };
    }));
  }

  function deleteCategory(catId: string) {
    setLocalCategories((prev) => prev.filter((c) => c.id !== catId));
    setLocalMenus((prev) => prev.map((menu) => ({ ...menu, categoryIds: menu.categoryIds.filter((id) => id !== catId) })));
    if (expandedId === catId) setExpandedId(null);
  }

  function startEditCat(cat: CardCategory) {
    setEditingCatId(cat.id);
    setEditCatName(cat.name);
    setEditCatColor(cat.color);
    setEditCatMenuId(cat.menuId ?? '');
  }

  function saveEditCat() {
    if (!editingCatId || !editCatName.trim()) return;
    const nextMenuId = editCatMenuId || undefined;
    setLocalCategories((prev) => prev.map((c): CardCategory => c.id === editingCatId ? { ...c, name: editCatName.trim(), color: editCatColor as string, ...(nextMenuId ? { menuId: nextMenuId } : {}) } : c));
    setLocalMenus((prev) => prev.map((menu) => ({
      ...menu,
      categoryIds: nextMenuId === menu.id
        ? Array.from(new Set([...menu.categoryIds, editingCatId]))
        : menu.categoryIds.filter((id) => id !== editingCatId),
    })));
    setEditingCatId(null);
  }

  function addMenu() {
    const name = newMenuName.trim();
    if (!name) return;
    setLocalMenus((prev) => [...prev, { id: 'menu_' + Date.now(), name, color: newMenuColor as string, categoryIds: [] }]);
    setNewMenuName('');
    setNewMenuColor(COLOR_OPTIONS[1]);
  }

  function saveMenuName(menuId: string) {
    if (!editMenuName.trim()) return;
    setLocalMenus((prev) => prev.map((menu) => menu.id === menuId ? { ...menu, name: editMenuName.trim() } : menu));
    setEditingMenuId(null);
  }

  function deleteMenu(menuId: string) {
    setLocalMenus((prev) => prev.filter((menu) => menu.id !== menuId));
    setLocalCategories((prev) => prev.map((category): CardCategory => category.menuId === menuId ? { ...category, menuId: undefined as unknown as string } : category));
  }

  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    onSave(localCategories);
    onSaveMenus(localMenus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localCategories, localMenus]);

  async function copySelected() {
    const text = localCategories
      .filter((c) => copyIds.has(c.id))
      .flatMap((c) => c.questions)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopiedFlash(true);
    setTimeout(() => setCopiedFlash(false), 1500);
  }

  function makeCardProps(cat: CardCategory, menuName?: string) {
    return {
      cat,
      menuName: menuName ?? undefined,
      advancedUnlocked,
      secretUnlocked: advancedUnlocked,
      localMenus,
      expanded: expandedId === cat.id,
      isEditing: editingCatId === cat.id,
      editCatName,
      editCatColor,
      editCatMenuId,
      newQuestionText: newQuestionInputs[cat.id] ?? '',
      onToggleExpand: () => toggleExpand(cat.id),
      onStartEdit: () => startEditCat(cat),
      onEditNameChange: setEditCatName,
      onEditColorChange: setEditCatColor,
      onEditMenuChange: setEditCatMenuId,
      onSaveEdit: saveEditCat,
      onCancelEdit: () => setEditingCatId(null),
      onDelete: () => deleteCategory(cat.id),
      onDeleteQuestion: (idx: number) => deleteQuestion(cat.id, idx),
      onUpdateQuestion: (idx: number, text: string) => updateQuestion(cat.id, idx, text),
      onNewQuestionChange: (value: string) => setNewQuestionInputs((prev) => ({ ...prev, [cat.id]: value })),
      onAddQuestion: () => addQuestion(cat.id),
      onQuestionPointsChange: (idx: number, points: number) => changeQuestionPoints(cat.id, idx, points),
    };
  }

  return (
    <div className="space-y-3">
      {/* Unassigned packs (main list) */}
      {unassignedCats.length > 0 && (
        <div className="flex items-center gap-2 px-1 pt-1">
          <Layers className="w-3.5 h-3.5 text-slate-500" />
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Főoldali paklik</p>
        </div>
      )}
      {unassignedCats.map((cat) => <CategoryCard key={cat.id} {...makeCardProps(cat)} />)}
      {unassignedCats.length > 0 && (
        <p className="text-xs text-slate-500 px-1">Összpont: ({unassignedCats.reduce((sum, cat) => sum + getCategoryPoints(cat), 0)})</p>
      )}

      {/* Packs grouped by home menu */}
      {groupedCategories.map(({ menu, cats }) => (
        <div key={menu.id} className="space-y-2 pt-2">
          <div className="flex items-center gap-2 px-1 pt-1">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: menu.color }} />
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide truncate">{menu.name}</p>
          </div>
          {cats.map((cat) => <CategoryCard key={cat.id} {...makeCardProps(cat, menu.name)} />)}
        </div>
      ))}

      {/* Advanced menus */}
      {advancedUnlocked && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-4">
          <div>
            <p className="text-sm font-semibold text-emerald-300">+ Úi menü</p>
            <p className="text-xs text-slate-500 mt-1">A menüpontok alatt külön paklik jelennek meg.</p>
          </div>
          <div className="flex gap-2">
            <input value={newMenuName} onChange={(e) => setNewMenuName(e.target.value)} placeholder="Új menüpont neve..." className="flex-1 min-w-0 bg-slate-800 text-sm text-slate-100 px-3 py-2.5 rounded-xl outline-none border border-slate-700 placeholder:text-slate-600" />
            <button onClick={addMenu} className="w-11 flex items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"><FolderPlus className="w-5 h-5" /></button>
          </div>
          <div className="space-y-2">
            {localMenus.map((menu) => (
              <div key={menu.id} className="rounded-xl bg-slate-900/60 border border-slate-800 p-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: menu.color }} />
                  {editingMenuId === menu.id ? (
                    <input value={editMenuName} onChange={(e) => setEditMenuName(e.target.value)} className="flex-1 min-w-0 bg-slate-800 text-sm text-slate-100 px-2 py-1 rounded-lg outline-none" />
                  ) : <span className="flex-1 text-sm font-medium text-slate-200 flex items-center gap-1.5"><FolderOpen className="w-3.5 h-3.5 text-slate-500" />{menu.name}</span>}
                  {editingMenuId === menu.id ? <button onClick={() => saveMenuName(menu.id)} className="text-emerald-400"><Check className="w-4 h-4" /></button> : <button onClick={() => { setEditingMenuId(menu.id); setEditMenuName(menu.name); }} className="text-slate-500"><Pencil className="w-4 h-4" /></button>}
                  <button onClick={() => deleteMenu(menu.id)} className="text-slate-500 hover:text-rose-400"><Trash2 className="w-4 h-4" /></button>
                </div>
                <p className="text-xs text-slate-500 mt-2">{menu.categoryIds.map((id) => localCategories.find((category) => category.id === id)?.name).filter(Boolean).join(' · ') || 'Még nincs alatta pakli'}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New category */}
      {showNewCategory && (
        <div className="rounded-2xl border border-amber-500/30 overflow-hidden bg-amber-500/5 p-4 space-y-3">
          <button onClick={handleNewCategoryClick} className="flex items-center gap-2 text-sm font-semibold text-amber-400"><Plus className="w-4 h-4" /> Új pakli</button>
          <input value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder="Új pakli neve..." className="w-full bg-slate-800 text-sm text-slate-100 px-3 py-2.5 rounded-xl outline-none border border-slate-700 placeholder:text-slate-600" />
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-slate-400">Kártyák pontértéke (1-5):</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => setNewCatPoints(n)}
                className={`w-6 h-6 rounded-lg text-xs flex items-center justify-center border transition-all ${
                  newCatPoints === n
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-transparent shadow shadow-amber-500/25'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {COLOR_OPTIONS.map((color) => <button key={color} onClick={() => setNewCatColor(color)} className={`w-8 h-8 rounded-lg transition-all ${newCatColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110' : ''}`} style={{ backgroundColor: color }} />)}
          </div>
          {advancedUnlocked && localMenus.length > 0 && (
            <select value={newCatMenuId} onChange={(e) => setNewCatMenuId(e.target.value)} className="w-full bg-slate-800 text-sm text-slate-200 px-3 py-2.5 rounded-xl border border-slate-700 outline-none">
              <option value="">Pakli helye: főlista</option>
              {localMenus.map((menu) => <option key={menu.id} value={menu.id}>{menu.name}</option>)}
            </select>
          )}
          <div className="flex gap-2">
            <button onClick={addCategory} className="w-1/2 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 text-sm font-semibold active:scale-95 transition-transform">Pakli hozzáadása</button>
            <button onClick={() => { setShowNewCategory(false); setNewCatName(''); }} className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-400 text-sm font-medium active:scale-95 transition-transform">Mégse</button>
          </div>
        </div>
      )}

      {!showNewCategory && (
        <button onClick={handleNewCategoryClick} className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed border-slate-700 text-slate-400 text-sm font-medium hover:border-amber-500/50 hover:text-amber-400 transition-colors active:scale-[0.98]">
          <Plus className="w-5 h-5" /> Új pakli
        </button>
      )}

      {/* Timer setting — advanced area */}
      {advancedUnlocked && (
        <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/50 p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center flex-shrink-0">
              <Hourglass className="w-4 h-4 text-amber-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-200">Időzítő</p>
              <p className="text-xs text-slate-500">Lapozási késleltetés: a lapok váltása ennyi másodpercig lesz zárolva.</p>
            </div>
            <span className="flex items-center gap-1 flex-shrink-0">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={90}
                step={1}
                value={drawDelay}
                onChange={(e) => {
                  const n = Math.round(Number(e.target.value));
                  if (Number.isNaN(n)) return;
                  onSaveDrawDelay(Math.min(90, Math.max(0, n)));
                }}
                className="w-14 text-center text-sm font-bold text-amber-400 bg-slate-800 border border-slate-700 rounded-lg py-1"
              />
              <span className="text-sm font-bold text-amber-400">mp</span>
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={90}
            step={1}
            value={drawDelay}
            onChange={(e) => onSaveDrawDelay(Number(e.target.value))}
            className="w-full accent-amber-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>0 mp</span>
            <span>90 mp</span>
          </div>
        </div>
      )}

      {advancedUnlocked && (
        <div className="rounded-2xl border border-amber-500/30 bg-slate-900/50 p-4 space-y-2">
          <div className="flex items-center gap-2">
            <ShellFanIcon className="w-4 h-4 text-amber-400" />
            <p className="text-sm font-semibold text-slate-200">Hátlapárak (10-100 kagyló)</p>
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
      )}

      {advancedUnlocked && (
        <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/50 p-4 space-y-2">
          <div className="flex items-center gap-2">
            <Copy className="w-4 h-4 text-emerald-300" />
            <p className="text-sm font-semibold text-slate-200">Paklik szövegének másolása</p>
          </div>
          <div className="max-h-56 overflow-y-auto no-scrollbar space-y-1.5">
            {localCategories.map((cat) => (
              <label key={cat.id} className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={copyIds.has(cat.id)}
                  onChange={() => setCopyIds((prev) => { const n = new Set(prev); if (n.has(cat.id)) n.delete(cat.id); else n.add(cat.id); return n; })}
                  className="accent-emerald-500"
                />
                <span className="truncate">{cat.name}</span>
              </label>
            ))}
          </div>
          <button onClick={copySelected} disabled={copyIds.size === 0} className="w-full py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-sm font-semibold disabled:opacity-40">
            {copiedFlash ? 'Vágólapra másolva' : 'Kijelöltek másolása vágólapra'}
          </button>
        </div>
      )}
    </div>
  );
}
