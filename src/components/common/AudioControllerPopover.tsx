import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Minus, Music, Plus, Volume2, VolumeX } from 'lucide-react';
import type { AudioControllerState } from '../../hooks/useAmbientSound';
import type { Lang } from '../../i18n/translations';

interface AudioControllerPopoverProps {
  controller: AudioControllerState;
  lang: Lang;
  buttonClassName: string;
  buttonAriaLabel: string;
  buttonTitle: string;
  testId?: string;
}

const POPOVER_MARGIN = 12;
const POPOVER_MAX_WIDTH = 276;

/**
 * Wraps the existing circular gold speaker button and opens a compact floating
 * espresso-and-gold audio controller popover via a portal so it is never clipped
 * by header backdrop-blur or hero layout containment on mobile or desktop.
 */
export const AudioControllerPopover = memo(function AudioControllerPopover({
  controller,
  lang,
  buttonClassName,
  buttonAriaLabel,
  buttonTitle,
  testId,
}: AudioControllerPopoverProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({
    top: 64,
    left: POPOVER_MARGIN,
    width: POPOVER_MAX_WIDTH,
  });
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const {
    tracks,
    activeTrackId,
    volume,
    isMuted,
    isSoundEnabled,
    isPlaying,
    failedTrackIds,
    selectTrack,
    setVolume,
    stepVolume,
    toggleSound,
  } = controller;

  const displayPercent = isMuted ? 0 : Math.round(volume * 100);

  const updatePopoverPosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn || typeof window === 'undefined') return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const width = Math.min(POPOVER_MAX_WIDTH, vw - POPOVER_MARGIN * 2);
    const idealLeft = rect.right - width;
    const left = Math.round(Math.max(POPOVER_MARGIN, Math.min(idealLeft, vw - width - POPOVER_MARGIN)));
    const top = Math.round(Math.min(rect.bottom + 10, Math.max(POPOVER_MARGIN, window.innerHeight - 280)));
    setCoords({ top, left, width });
  }, []);

  useEffect(() => {
    if (!open) return;

    updatePopoverPosition();

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (buttonRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    const handleReposition = () => updatePopoverPosition();

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('resize', handleReposition, { passive: true });
    window.addEventListener('scroll', handleReposition, { passive: true });

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition);
    };
  }, [open, updatePopoverPosition]);

  const titleText = lang === 'vi' ? 'Âm thanh nền' : 'Ambient Audio';
  const muteBtnLabel = isSoundEnabled
    ? lang === 'vi'
      ? 'Tắt âm'
      : 'Mute'
    : lang === 'vi'
      ? 'Bật âm'
      : 'Unmute';
  const missingFileLabel = lang === 'vi' ? 'Chưa có file' : 'Missing file';
  const sliderFillStyle = { width: `${displayPercent}%` };
  const popoverStyle = {
    top: `${coords.top}px`,
    left: `${coords.left}px`,
    width: `${coords.width}px`,
    backgroundColor: 'rgba(16, 11, 8, 0.88)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
  };

  return (
    <div className="relative inline-flex shrink-0" data-sound-control="true">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          updatePopoverPosition();
          setOpen((prev) => !prev);
        }}
        aria-label={buttonAriaLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={buttonTitle}
        data-testid={testId}
        data-sound-control="true"
        className={buttonClassName}
      >
        {isSoundEnabled ? (
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={titleText}
            data-sound-control="true"
            style={popoverStyle}
            className="fixed z-[160] rounded-xl border border-[#A67C2E]/65 p-3 font-sans normal-case tracking-normal text-[#F4DDA8] shadow-[0_18px_42px_rgba(0,0,0,0.68)]"
          >
            {/* Compact header */}
            <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[#A67C2E]/25 pb-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <Music className="h-3.5 w-3.5 shrink-0 text-[#E6BE68]" aria-hidden="true" />
                <span className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F4DDA8]">
                  {titleText}
                </span>
              </div>
              <span className="shrink-0 font-mono-tabular text-[10px] text-[#E6BE68]/80">
                {displayPercent}%
              </span>
            </div>

            {/* 3 Track selector buttons */}
            <div
              role="radiogroup"
              aria-label={lang === 'vi' ? 'Chọn bài nhạc' : 'Select music track'}
              className="mb-3 flex flex-col gap-1.5"
            >
              {tracks.map((track) => {
                const isActive = track.id === activeTrackId;
                const isFailed = Boolean(failedTrackIds[track.id]);
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => selectTrack(track.id)}
                    title={track.title}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-[12px] leading-snug transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E6BE68] ${
                      isActive
                        ? 'border-[#C99B3B]/80 bg-[#C99B3B]/18 text-[#FFF1C9]'
                        : 'border-[#A67C2E]/25 bg-[#120C08]/70 text-[#EED59F]/80 hover:border-[#C99B3B]/50 hover:bg-[#2A1C12] hover:text-[#FFF1C9]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          isActive && isSoundEnabled && !isFailed
                            ? 'bg-[#F5CA68] shadow-[0_0_8px_rgba(245,202,104,0.85)]'
                            : isActive
                              ? 'bg-[#C99B3B]'
                              : 'bg-[#A67C2E]/35'
                        }`}
                      />
                      <span className="truncate font-medium">{track.title}</span>
                    </span>
                    {isFailed ? (
                      <span className="shrink-0 text-[10px] font-medium text-[#E6A07E]/90">
                        {missingFileLabel}
                      </span>
                    ) : isActive && isPlaying && isSoundEnabled ? (
                      <span className="shrink-0 font-mono-tabular text-[10px] text-[#E6BE68]/85">
                        ON
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Volume slider with -10% / +10% buttons */}
            <div className="mb-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepVolume(-0.1)}
                aria-label={lang === 'vi' ? 'Giảm âm lượng 10%' : 'Decrease volume 10%'}
                title="-10%"
                disabled={displayPercent <= 0}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#A67C2E]/45 bg-[#120C08]/80 text-[#F4DDA8] transition-colors hover:border-[#E6BE68] hover:bg-[#2E1F14] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E6BE68]"
              >
                <Minus className="h-3 w-3" aria-hidden="true" />
              </button>

              <div className="relative flex h-7 flex-1 items-center">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#3A291C]">
                  <div
                    className="h-full rounded-full bg-[#D8AA46] transition-[width] duration-75"
                    style={sliderFillStyle}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={displayPercent}
                  onChange={(e) => setVolume(Number(e.target.value) / 100)}
                  aria-label={lang === 'vi' ? 'Âm lượng' : 'Volume'}
                  className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-[#1B120C] [&::-webkit-slider-thumb]:bg-[#F5CA68] [&::-webkit-slider-thumb]:shadow-[0_0_0_2px_rgba(201,155,59,0.45)] [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-[#1B120C] [&::-moz-range-thumb]:bg-[#F5CA68] [&::-moz-range-thumb]:shadow-[0_0_0_2px_rgba(201,155,59,0.45)]"
                />
              </div>

              <button
                type="button"
                onClick={() => stepVolume(0.1)}
                aria-label={lang === 'vi' ? 'Tăng âm lượng 10%' : 'Increase volume 10%'}
                title="+10%"
                disabled={displayPercent >= 100}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#A67C2E]/45 bg-[#120C08]/80 text-[#F4DDA8] transition-colors hover:border-[#E6BE68] hover:bg-[#2E1F14] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E6BE68]"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>

            {/* Complete Mute / Unmute toggle */}
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={!isSoundEnabled}
              className={`flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11.5px] font-semibold tracking-wide transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E6BE68] ${
                isSoundEnabled
                  ? 'border-[#A67C2E]/45 bg-[#120C08]/80 text-[#F4DDA8] hover:border-[#C99B3B] hover:bg-[#2A1C12]'
                  : 'border-[#C99B3B]/75 bg-[#C99B3B]/20 text-[#FFF1C9] hover:bg-[#C99B3B]/30'
              }`}
            >
              {isSoundEnabled ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{muteBtnLabel}</span>
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
});
