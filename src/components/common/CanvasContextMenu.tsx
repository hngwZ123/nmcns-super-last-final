import { useEffect, useState } from 'react';
import {
  ArrowUp,
  Copy,
  Flame,
  Globe,
  Home,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CONTACT_EMAIL, UI_TEXT, type Lang } from '../../i18n/translations';
import type { ZinePage } from '../../types/zine';
import { copyTextSafely } from '../../utils/search';

interface CanvasContextMenuProps {
  lang: Lang;
  effectsEnabled: boolean;
  isSoundEnabled: boolean;
  onOpenCover: () => void;
  onNavigate: (page: ZinePage) => void;
  onToggleLang: () => void;
  onToggleSound: () => void;
  onToggleEffects: () => void;
  onCopySuccess: (msg: string) => void;
}

/**
 * Custom desktop right-click menu on empty portfolio background canvas (#34).
 * Strictly bypassed on inputs, textareas, links, buttons, images, or selected text.
 */
export function CanvasContextMenu({
  lang,
  effectsEnabled,
  isSoundEnabled,
  onOpenCover,
  onNavigate,
  onToggleLang,
  onToggleSound,
  onToggleEffects,
  onCopySuccess,
}: CanvasContextMenuProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const t = UI_TEXT[lang];

  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      if (window.innerWidth < 768) return;
      const selection = window.getSelection()?.toString() ?? '';
      if (selection.trim().length > 0) return;

      const target = e.target as HTMLElement | null;
      if (
        target?.closest('input, textarea, select, a, button, img, [contenteditable="true"], [role="dialog"], [data-testid="docx-evidence-viewer"]')
      ) {
        return;
      }

      e.preventDefault();
      const x = Math.min(window.innerWidth - 220, Math.max(8, e.clientX));
      const y = Math.min(window.innerHeight - 290, Math.max(8, e.clientY));
      setPos({ x, y });
    };

    const close = () => setPos(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPos(null);
    };

    window.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('click', close);
      window.removeEventListener('scroll', close);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!pos) return null;

  const act = (fn: () => void) => {
    fn();
    setPos(null);
  };

  return (
    <div
      role="menu"
      aria-label="Quick menu"
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      onClick={(e) => e.stopPropagation()}
      className="no-print fixed z-[180] w-52 overflow-hidden rounded-xl border border-[#F59E0B]/35 bg-[#120907]/96 p-1.5 text-xs text-[#FFF7ED] shadow-2xl"
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => act(onOpenCover)}
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[#F59E0B]/15 hover:text-[#FDE68A] cursor-pointer"
      >
        <Home className="h-3.5 w-3.5 text-[#FBBF24]" />
        {t.nav.cover}
      </button>
      {(
        [
          ['about', t.nav.about],
          ['projects', t.nav.projects],
          ['conclusion', t.nav.conclusion],
          ['files', t.nav.files],
          ['mystery', t.nav.mystery],
        ] as const
      ).map(([page, label]) => (
        <button
          key={page}
          type="button"
          role="menuitem"
          onClick={() => act(() => onNavigate(page))}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 pl-8 text-left text-[#FFF7ED]/85 hover:bg-[#F59E0B]/15 hover:text-[#FDE68A] cursor-pointer"
        >
          {label}
        </button>
      ))}

      <div className="my-1 h-px bg-[#F59E0B]/20" />

      <button
        type="button"
        role="menuitem"
        onClick={() => act(onToggleLang)}
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-[#F59E0B]/15 hover:text-[#FDE68A] cursor-pointer"
      >
        <Globe className="h-3.5 w-3.5 text-[#FBBF24]" />
        {lang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => act(onToggleSound)}
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-[#F59E0B]/15 hover:text-[#FDE68A] cursor-pointer"
      >
        {isSoundEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#FBBF24]" /> : <VolumeX className="h-3.5 w-3.5 text-[#FFF7ED]/60" />}
        {isSoundEnabled ? t.controls.soundOn : t.controls.soundOff}
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => act(onToggleEffects)}
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-[#F59E0B]/15 hover:text-[#FDE68A] cursor-pointer"
      >
        <Flame className="h-3.5 w-3.5 text-[#FBBF24]" />
        {effectsEnabled ? t.controls.effectsOn : t.controls.effectsOff}
      </button>

      <div className="my-1 h-px bg-[#F59E0B]/20" />

      <button
        type="button"
        role="menuitem"
        onClick={() =>
          act(async () => {
            const ok = await copyTextSafely(CONTACT_EMAIL);
            if (ok) onCopySuccess(t.conclusion.emailCopied);
          })
        }
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-[#F59E0B]/15 hover:text-[#FDE68A] cursor-pointer"
      >
        <Copy className="h-3.5 w-3.5 text-[#FBBF24]" />
        {t.conclusion.copyEmail}
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => act(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-[#F59E0B]/15 hover:text-[#FDE68A] cursor-pointer"
      >
        <ArrowUp className="h-3.5 w-3.5 text-[#FBBF24]" />
        {t.controls.backToTop}
      </button>
    </div>
  );
}
