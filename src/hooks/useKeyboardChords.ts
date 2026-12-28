import { useEffect, useRef } from 'react';
import type { ZinePage, ZineProject } from '../types/zine';

interface UseKeyboardChordsOptions {
  projects: ZineProject[];
  disabled?: boolean;
  onOpenCover: () => void;
  onNavigate: (page: ZinePage) => void;
  onOpenProject: (projectId: string) => void;
}

/**
 * Keyboard numeric & chord navigation (#36):
 * - 1..7: open Week 01..07 directly
 * - G followed within 800ms by H (Cover), A (About), P (Projects), C (Conclusion), F (Files)
 * Automatically bypassed when typing inside inputs, textareas, selects, or dialogs.
 */
export function useKeyboardChords({
  projects,
  disabled = false,
  onOpenCover,
  onNavigate,
  onOpenProject,
}: UseKeyboardChordsOptions) {
  const gPressedAtRef = useRef<number>(0);

  useEffect(() => {
    if (disabled || typeof window === 'undefined') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
        return;
      }

      const key = e.key.toLowerCase();
      const now = performance.now();

      if (gPressedAtRef.current > 0 && now - gPressedAtRef.current <= 800) {
        gPressedAtRef.current = 0;
        if (key === 'h') {
          e.preventDefault();
          onOpenCover();
        } else if (key === 'a') {
          e.preventDefault();
          onNavigate('about');
        } else if (key === 'p') {
          e.preventDefault();
          onNavigate('projects');
        } else if (key === 'c' || key === 'k') {
          e.preventDefault();
          onNavigate('conclusion');
        } else if (key === 'f') {
          e.preventDefault();
          onNavigate('files');
        }
        return;
      }

      if (key === 'g') {
        gPressedAtRef.current = now;
        return;
      }

      if (key >= '1' && key <= '7') {
        const idx = Number(key) - 1;
        const proj = projects[idx];
        if (proj) {
          e.preventDefault();
          onOpenProject(proj.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [projects, disabled, onOpenCover, onNavigate, onOpenProject]);
}
