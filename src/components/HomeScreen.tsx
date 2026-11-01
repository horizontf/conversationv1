import { Layers, Play, RotateCcw, Settings, LogOut, Sparkles, FolderOpen, Image } from 'lucide-react';
import ShellFanIcon from './ShellFanIcon';
import type { CardMenu } from '@/types';
import { EMOTIONS_MENU_ID } from '@/emotionData';

interface HomeScreenProps {
  onNewGame: () => void;
  onContinue: () => void;
  onSettings: () => void;
  onExit: () => void;
  hasSaved: boolean;
  menus: CardMenu[];
  onMenu: (menu: CardMenu) => void;
  onBackgrounds: () => void;
}

export default function HomeScreen({
  onNewGame,
  onContinue,
  onSettings,
  onExit,
  hasSaved,
  menus,
  onMenu,
  onBackgrounds,
}: HomeScreenProps) {
  const emotionsMenu = menus.find((m) => m.id === EMOTIONS_MENU_ID);
  const otherMenus = menus.filter((m) => m.id !== EMOTIONS_MENU_ID);
  return (
    <div className="screen-enter app-screen home-screen relative flex flex-col items-center justify-center px-6 safe-top safe-bottom">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="float-orb absolute -top-20 -left-20 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="float-orb-delayed absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-rose-500/10 blur-3xl" />
        <div className="float-orb absolute -bottom-20 left-1/4 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      {/* Logo / Title */}
      <div className="relative z-10 flex flex-col items-center mb-12">
        <div className="relative mb-5">
          <div className="absolute inset-0 bg-amber-500/20 blur-2xl rounded-3xl" />
          <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 flex items-center justify-center shadow-2xl shadow-amber-500/30">
            <Layers className="w-12 h-12 text-white" strokeWidth={1.5} />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-center tracking-tight">
          Beszélgető<span className="text-amber-400">kártyák</span>
        </h1>
        <p className="text-slate-400 text-sm mt-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          Beszélgess egy pakli kártyával
        </p>
      </div>

      {/* Menu buttons */}
      <div className="relative z-10 w-full max-w-sm space-y-3 flex flex-col items-center">
        <MenuButton
          icon={<Play className="w-5 h-5" />}
          label="Kérdések"
          onClick={onNewGame}
          primary
        />
        {emotionsMenu && (
          <MenuButton
            icon={<Play className="w-5 h-5" />}
            label={emotionsMenu.name}
            onClick={() => onMenu(emotionsMenu)}
            primary
          />
        )}
        <MenuButton
          icon={<RotateCcw className="w-5 h-5" />}
          label="Folytatás"
          onClick={onContinue}
          disabled={!hasSaved}
        />
        {otherMenus.map((menu) => (
          <MenuButton
            key={menu.id}
            icon={<FolderOpen className="w-5 h-5" />}
            label={menu.name}
            onClick={() => onMenu(menu)}
          />
        ))}
        <MenuButton
          icon={<Image className="w-5 h-5" />}
          label="Hátlap"
          onClick={onBackgrounds}
        />
        <MenuButton
          icon={<Settings className="w-5 h-5" />}
          label="Beállítások"
          onClick={onSettings}
        />
        <MenuButton
          icon={<LogOut className="w-5 h-5" />}
          label="Kilépés"
          onClick={onExit}
          subtle
        />
      </div>

      <p className="relative z-10 text-slate-600 text-xs mt-10 flex items-center gap-1">
        Készült szeretettel <ShellFanIcon className="w-3 h-3 text-amber-400/60" />
      </p>
    </div>
  );
}

interface MenuButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  primary?: boolean;
  subtle?: boolean;
  accent?: boolean;
  disabled?: boolean;
}

function MenuButton({ icon, label, onClick, primary, subtle, accent, disabled }: MenuButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-1/2 flex items-center gap-2 px-2 sm:gap-4 sm:px-5 py-4 rounded-2xl font-medium text-base
        transition-all duration-200 active:scale-[0.97]
        ${primary
          ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 hover:shadow-xl hover:shadow-amber-500/30'
          : subtle
          ? 'bg-transparent text-slate-500 border border-slate-800 hover:bg-slate-900'
          : accent
          ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-500/25 hover:shadow-xl hover:shadow-rose-500/30'
          : 'bg-slate-800/80 text-slate-100 border border-slate-700/50 hover:bg-slate-700/80'
        }
        ${disabled ? 'opacity-40 cursor-not-allowed' : ''}
      `}
    >
      <span className={`shrink-0 ${primary || accent ? 'text-white' : 'text-slate-400'}`}>{icon}</span>
      <span className="min-w-0 break-words text-left">{label}</span>
    </button>
  );
}
