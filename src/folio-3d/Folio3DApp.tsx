import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  FileText,
  Mail,
  Megaphone,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import './styles/folio3d.css';
import Application from './javascript/Application.js';
import { PdfCanvasViewer } from '../components/zine/PdfCanvasViewer';
import { safeAssetUrl } from '../utils/zipDownload';
import type { CloserLookTab, ConclusionCard, ZineProfile, ZineProject } from '../types/zine';
import { getProjectBoardImages } from './utils/dataBridge';

const EMAIL = 'kayash0904@gmail.com';

type ZoneKey = 'intro' | 'crossroads' | 'projects' | 'information' | 'playground';

interface HudTelemetry {
  carX: number;
  carY: number;
  carAngle: number;
}

interface MinimapMarker {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
}

const CORE_MINIMAP_MARKERS: MinimapMarker[] = [
  { id: 'ulis-shield', label: 'Khiên ULIS', x: 0, y: -30, color: '#3b82f6' },
  { id: 'i-love-ulis', label: 'I ❤️ ULIS', x: -9, y: -39, color: '#f43f5e' },
  { id: 'bowling', label: 'Bowling', x: -42, y: -30, color: '#fb923c' },
  { id: 'thap-rua', label: 'Tháp Rùa 🇻🇳', x: -10.5, y: -52.5, color: '#da251d' },
];

const ZONE_LABELS: Record<ZoneKey, string> = {
  intro: 'Khởi đầu · TUẤN HƯNG',
  crossroads: 'Ngã tư trung tâm',
  projects: 'Dự án · Tuần 01–07',
  information: 'Giới thiệu & Tổng kết',
  playground: 'Sân chơi gạch & Bowling',
};

const MINIMAP_BOUNDS = {
  minX: -58,
  maxX: 26,
  minY: -86,
  maxY: 6,
};

function projectToMinimap(x: number, y: number, size: number): { mx: number; my: number } {
  const pad = 10;
  const inner = size - pad * 2;
  const nx = (x - MINIMAP_BOUNDS.minX) / (MINIMAP_BOUNDS.maxX - MINIMAP_BOUNDS.minX);
  const ny = 1 - (y - MINIMAP_BOUNDS.minY) / (MINIMAP_BOUNDS.maxY - MINIMAP_BOUNDS.minY);
  return {
    mx: pad + Math.min(1, Math.max(0, nx)) * inner,
    my: pad + Math.min(1, Math.max(0, ny)) * inner,
  };
}

interface Folio3DAppProps {
  profile: ZineProfile;
  projects: ZineProject[];
  conclusionCards: ConclusionCard[];
  closerLookTabs: CloserLookTab[];
  viewedIds: string[];
  onMarkViewed: (projectId: string) => void;
  onExit: () => void;
}

export const Folio3DApp: React.FC<Folio3DAppProps> = ({
  profile,
  projects,
  conclusionCards,
  closerLookTabs,
  viewedIds,
  onMarkViewed,
  onExit,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const appRef = useRef<Application | null>(null);

  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [zone, setZone] = useState<ZoneKey>('intro');
  const [muted, setMuted] = useState(false);
  const [dockOpen, setDockOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );
  const [isTouchViewport, setIsTouchViewport] = useState(false);

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [evidenceIndex, setEvidenceIndex] = useState(0);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [activeModal, setActiveModal] = useState<'about' | 'conclusion' | null>(null);
  const [socialPrompt, setSocialPrompt] = useState<{ label: string; url: string } | null>(null);
  const carArrowRef = useRef<SVGGElement | null>(null);
  const lastHudRef = useRef<HudTelemetry>({
    carX: 0,
    carY: -0.6,
    carAngle: -Math.PI * 0.5,
  });
  const minimapSizeRef = useRef(128);

  const callbacksRef = useRef({
    onMarkViewed,
    onExit,
  });
  callbacksRef.current = { onMarkViewed, onExit };

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) ?? null,
    [projects, selectedProjectId],
  );

  const selectedImages = useMemo(
    () => (selectedProject ? getProjectBoardImages(selectedProject) : []),
    [selectedProject],
  );

  const hasOverlayOpen = Boolean(selectedProject || activeModal);

  useEffect(() => {
    const checkTouch = () => {
      setIsTouchViewport(
        window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768,
      );
    };
    checkTouch();
    window.addEventListener('resize', checkTouch, { passive: true });
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  // Lock page scroll strictly while mounted and signal background optics hooks to yield to WebGL
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.dataset.folio3dActive = '1';
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      delete document.body.dataset.folio3dActive;
    };
  }, []);

  // Pause 3D driving controls whenever a modal or the start screen is open
  useEffect(() => {
    appRef.current?.setPaused(!started || hasOverlayOpen);
  }, [started, hasOverlayOpen]);

  // Global Esc handler: closes modal first, otherwise exits 3D portfolio cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (selectedProjectId) {
          if (showPdfPreview) {
            setShowPdfPreview(false);
            return;
          }
          setSelectedProjectId(null);
          return;
        }
        if (activeModal) {
          setActiveModal(null);
          return;
        }
        callbacksRef.current.onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [selectedProjectId, showPdfPreview, activeModal]);

  // Mount Three.js + Cannon.js Application once after Vietnamese fonts are ready
  useEffect(() => {
    let cancelled = false;
    const mount = rootRef.current;
    const canvas = canvasRef.current;
    if (!mount || !canvas) return;

    const boot = async () => {
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // proceed with available fonts
        }
      }
      if (cancelled) return;

      const app = new Application({
        $canvas: canvas,
        mountContainer: mount,
        data: {
          profile,
          projects,
          conclusionCards,
          viewedIds,
          email: EMAIL,
        },
        callbacks: {
          onProgress: (p: number) => {
            if (!cancelled) setProgress(Math.min(1, Math.max(0, p)));
          },
          onReady: () => {
            if (!cancelled) {
              setProgress(1);
              setReady(true);
            }
          },
          onStarted: () => {
            if (!cancelled) setStarted(true);
          },
          onZoneChange: (nextZone: ZoneKey) => {
            if (!cancelled) setZone(nextZone);
          },
          onSelectProject: (projectId: string) => {
            if (cancelled) return;
            setEvidenceIndex(0);
            setShowPdfPreview(false);
            setActiveModal(null);
            setSelectedProjectId(projectId);
            callbacksRef.current.onMarkViewed(projectId);
          },
          onOpenAbout: () => {
            if (cancelled) return;
            setSelectedProjectId(null);
            setActiveModal('about');
          },
          onOpenConclusion: () => {
            if (cancelled) return;
            setSelectedProjectId(null);
            setActiveModal('conclusion');
          },
          onOpenEmail: () => {
            if (cancelled) return;
            window.location.href = `mailto:${EMAIL}`;
          },
          onOpenSocial: (payload: { label: string; url: string }) => {
            if (cancelled) return;
            setSocialPrompt(payload);
          },
          onExit: () => {
            if (!cancelled) callbacksRef.current.onExit();
          },
          onHudUpdate: (nextHud: HudTelemetry) => {
            if (cancelled) return;
            lastHudRef.current = nextHud;
            const g = carArrowRef.current;
            if (g) {
              const pt = projectToMinimap(nextHud.carX, nextHud.carY, minimapSizeRef.current);
              const deg = (-nextHud.carAngle * 180) / Math.PI + 90;
              g.setAttribute('transform', `translate(${pt.mx.toFixed(1)}, ${pt.my.toFixed(1)}) rotate(${deg.toFixed(1)})`);
            }
          },
          onMuteChange: (nextMuted: boolean) => {
            if (!cancelled) setMuted(nextMuted);
          },
        },
      });

      appRef.current = app;
      app.setPaused(true);
    };

    void boot();

    return () => {
      cancelled = true;
      appRef.current?.destructor();
      appRef.current = null;
    };
    // Intentionally mount once for WebGL stability
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStart = useCallback(() => {
    if (!ready) return;
    setStarted(true);
    appRef.current?.startExperience();
    appRef.current?.playUiSound();
    appRef.current?.setPaused(false);
  }, [ready]);

  const handleToggleMute = useCallback(() => {
    const next = appRef.current?.toggleMute() ?? !muted;
    setMuted(next);
  }, [muted]);

  const handleReset = useCallback(() => {
    appRef.current?.playUiSound();
    appRef.current?.resetCar();
  }, []);

  const handleHorn = useCallback(() => {
    appRef.current?.triggerHorn();
  }, []);

  const handleTeleport = useCallback((target: ZoneKey) => {
    appRef.current?.playUiSound();
    setZone(target);
    appRef.current?.teleportTo(target);
  }, []);

  const touchBind = (key: 'up' | 'down' | 'left' | 'right' | 'brake') => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      appRef.current?.setTouchControl(key, true);
    },
    onPointerUp: () => appRef.current?.setTouchControl(key, false),
    onPointerLeave: () => appRef.current?.setTouchControl(key, false),
    onPointerCancel: () => appRef.current?.setTouchControl(key, false),
  });

  const percent = Math.round(progress * 100);
  const minimapSize = isTouchViewport ? 104 : 128;
  minimapSizeRef.current = minimapSize;
  const initialCarPos = projectToMinimap(lastHudRef.current.carX, lastHudRef.current.carY, minimapSize);
  const initialCarDeg = (-lastHudRef.current.carAngle * 180) / Math.PI + 90;

  return (
    <div
      ref={rootRef}
      className="folio3d-root"
      data-testid="folio3d-root"
      role="application"
      aria-label="Portfolio 3D tương tác — Nguyễn Tuấn Hưng"
    >
      {/* Isolated WebGL canvas surface */}
      <canvas ref={canvasRef} className="folio3d-canvas" />

      {/* Top HUD Bar */}
      <header className="pointer-events-none absolute top-0 right-0 left-0 z-20 flex items-start justify-between gap-2 px-3 py-3 sm:px-6 sm:py-4">
        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onExit}
            data-testid="folio3d-exit-btn"
            className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/45 bg-[#140906]/90 px-3.5 py-2 text-xs font-semibold text-[#FFF7ED] shadow-lg transition-colors hover:border-[#FBBF24] hover:bg-[#23100A] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
            <span>Quay lại portfolio</span>
            <kbd className="hidden rounded border border-[#FFF7ED]/20 bg-[#FFF7ED]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#FDE68A] sm:inline">
              Esc
            </kbd>
          </button>

          {started && (
            <div className="hidden rounded-full border border-[#FFF7ED]/15 bg-[#140906]/85 px-3.5 py-2 text-[11px] font-semibold tracking-wide text-[#FDE68A] sm:block">
              {ZONE_LABELS[zone]}
            </div>
          )}
        </div>

        {/* Top-Right Utilities + Compact Mini-map */}
        {started && (
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handleHorn}
                aria-label="Bấm còi xe (H)"
                title="Còi xe (H)"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#FFF7ED]/20 bg-[#140906]/90 text-[#FFF7ED] transition-colors hover:border-[#F59E0B] hover:text-[#FBBF24] cursor-pointer"
              >
                <Megaphone className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Đặt lại xe tại chỗ (R)"
                title="Reset xe tại chỗ (R)"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#FFF7ED]/20 bg-[#140906]/90 text-[#FFF7ED] transition-colors hover:border-[#F59E0B] hover:text-[#FBBF24] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={muted ? 'Bật âm thanh (M)' : 'Tắt âm thanh (M)'}
                title={muted ? 'Bật âm thanh (M)' : 'Tắt âm thanh (M)'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#FFF7ED]/20 bg-[#140906]/90 text-[#FFF7ED] transition-colors hover:border-[#F59E0B] hover:text-[#FBBF24] cursor-pointer"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {!hasOverlayOpen && (
              <div
                className="overflow-hidden rounded-2xl border border-[#F59E0B]/35 bg-[#140906]/90 p-1 shadow-xl"
                aria-label="Bản đồ thu nhỏ"
              >
                <svg
                  width={minimapSize}
                  height={minimapSize}
                  viewBox={`0 0 ${minimapSize} ${minimapSize}`}
                  className="block"
                >
                  <line
                    x1={minimapSize * 0.5}
                    y1={4}
                    x2={minimapSize * 0.5}
                    y2={minimapSize - 4}
                    stroke="rgba(255,247,237,0.1)"
                    strokeWidth="1"
                  />
                  <line
                    x1={4}
                    y1={minimapSize * 0.5}
                    x2={minimapSize - 4}
                    y2={minimapSize * 0.5}
                    stroke="rgba(255,247,237,0.1)"
                    strokeWidth="1"
                  />
                  {CORE_MINIMAP_MARKERS.map((m) => {
                    const pt = projectToMinimap(m.x, m.y, minimapSize);
                    return (
                      <g key={m.id}>
                        <title>{m.label}</title>
                        <circle
                          cx={pt.mx}
                          cy={pt.my}
                          r={3.5}
                          fill={m.color}
                          stroke="rgba(18,9,7,0.85)"
                          strokeWidth="1"
                        />
                      </g>
                    );
                  })}
                  <g
                    ref={carArrowRef}
                    transform={`translate(${initialCarPos.mx.toFixed(1)}, ${initialCarPos.my.toFixed(1)}) rotate(${initialCarDeg.toFixed(1)})`}
                  >
                    <polygon
                      points="0,-6 4.5,4.5 0,2 -4.5,4.5"
                      fill="#FFFFFF"
                      stroke="#140906"
                      strokeWidth="1.2"
                    />
                  </g>
                </svg>
                <div className="flex items-center justify-between px-1.5 pt-0.5 pb-0.5 text-[8.5px] font-semibold text-[#FFF7ED]/70">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" /> ULIS
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#f43f5e]" /> I♥U
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#fb923c]" /> Bowl
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Start / Loading Overlay */}
      {!started && (
        <div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-gradient-to-b from-[#1C0D08]/92 via-[#2A120A]/86 to-[#140906]/95 px-6 text-center"
          data-testid="folio3d-start-screen"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#F59E0B]">
            Bản đồ 3D · Easter Egg
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#FFF7ED] sm:text-5xl">
            {profile.fullName}
          </h1>
          <p className="mt-2.5 max-w-md text-xs leading-relaxed text-[#FFF7ED]/75 sm:text-sm">
            MSSV {profile.studentId} · QH2026 · {profile.major}
            <br />
            Lái xe khám phá 7 tuần thực hành, Giới thiệu và Tổng kết học phần.
          </p>

          <div className="mt-7 w-full max-w-xs">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#FFF7ED]/12">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D97706] to-[#FDE68A] transition-[width] duration-200"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] font-semibold tabular-nums tracking-wider text-[#FDE68A]/85">
              {ready ? 'SẴN SÀNG KHÁM PHÁ' : `ĐANG TẢI THẾ GIỚI 3D · ${percent}%`}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={!ready}
              onClick={handleStart}
              data-testid="folio3d-start-btn"
              className={`rounded-full px-6 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                ready
                  ? 'bg-[#F59E0B] text-[#120907] shadow-[0_8px_28px_rgba(245,158,11,0.35)] hover:bg-[#FBBF24]'
                  : 'cursor-not-allowed bg-[#FFF7ED]/12 text-[#FFF7ED]/45'
              }`}
            >
              {ready ? 'Bắt đầu lái xe' : 'Đang chuẩn bị...'}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-full border border-[#FFF7ED]/25 bg-transparent px-5 py-2.5 text-xs font-semibold text-[#FFF7ED]/80 transition-colors hover:border-[#F59E0B]/60 hover:text-[#FFF7ED] cursor-pointer"
            >
              Quay lại bản chính
            </button>
          </div>

          <p className="mt-6 text-[11px] text-[#FFF7ED]/55">
            Phím điều khiển: WASD / Mũi tên · Space: Phanh · Shift: Tăng tốc · H: Còi · R: Reset xe · M: Tắt tiếng · Esc: Thoát
          </p>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock + Non-Overlapping Mobile Touch Controls */}
      {started && !hasOverlayOpen && (
        <div
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 flex flex-col items-center gap-2 px-2.5 sm:px-3"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          {isTouchViewport && (
            <div className="flex w-full max-w-[820px] items-end justify-between px-1 sm:px-2">
              <div className="pointer-events-auto grid grid-cols-3 gap-1.5">
                <div />
                <button
                  type="button"
                  aria-label="Tiến"
                  {...touchBind('up')}
                  className="flex h-11 w-11 touch-manipulation select-none items-center justify-center rounded-xl border border-[#F59E0B]/55 bg-[#140906]/92 text-[#FFF7ED] shadow-lg active:bg-[#F59E0B] active:text-[#120907]"
                >
                  <ChevronUp className="h-5 w-5" />
                </button>
                <div />
                <button
                  type="button"
                  aria-label="Rẽ trái"
                  {...touchBind('left')}
                  className="flex h-11 w-11 touch-manipulation select-none items-center justify-center rounded-xl border border-[#F59E0B]/55 bg-[#140906]/92 text-[#FFF7ED] shadow-lg active:bg-[#F59E0B] active:text-[#120907]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Lùi"
                  {...touchBind('down')}
                  className="flex h-11 w-11 touch-manipulation select-none items-center justify-center rounded-xl border border-[#F59E0B]/55 bg-[#140906]/92 text-[#FFF7ED] shadow-lg active:bg-[#F59E0B] active:text-[#120907]"
                >
                  <ChevronDown className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Rẽ phải"
                  {...touchBind('right')}
                  className="flex h-11 w-11 touch-manipulation select-none items-center justify-center rounded-xl border border-[#F59E0B]/55 bg-[#140906]/92 text-[#FFF7ED] shadow-lg active:bg-[#F59E0B] active:text-[#120907]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="pointer-events-auto flex items-end gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset xe tại chỗ"
                  className="touch-manipulation select-none rounded-xl border border-[#FFF7ED]/25 bg-[#140906]/92 px-3 py-3 text-[11px] font-bold text-[#FFF7ED] shadow-lg active:bg-[#F59E0B] active:text-[#120907]"
                >
                  Reset xe
                </button>
                <button
                  type="button"
                  aria-label="Phanh"
                  {...touchBind('brake')}
                  className="touch-manipulation select-none rounded-xl border border-[#F59E0B]/65 bg-[#140906]/94 px-4 py-3 text-xs font-extrabold tracking-wide text-[#FDE68A] shadow-lg active:bg-[#F59E0B] active:text-[#120907]"
                >
                  PHANH
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-[#FFF7ED]/20 bg-[#140906]/92 px-3 py-1 text-[10.5px] font-semibold text-[#FDE68A] shadow-md transition-colors hover:border-[#F59E0B] cursor-pointer"
          >
            {dockOpen ? (
              <>
                <ChevronDown className="h-3 w-3" aria-hidden="true" />
                Ẩn thanh điều hướng
              </>
            ) : (
              <>
                <ChevronUp className="h-3 w-3" aria-hidden="true" />
                Hiện thanh điều hướng
              </>
            )}
          </button>

          {dockOpen && (
            <nav
              aria-label="Điều hướng khu vực 3D"
              className="folio3d-enter pointer-events-auto flex w-full max-w-[820px] flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#F59E0B]/35 bg-[#140906]/94 px-2.5 py-2 shadow-2xl sm:gap-2 sm:px-4 sm:py-2.5"
            >
              {(
                [
                  { id: 'intro', label: 'Khởi đầu' },
                  { id: 'projects', label: 'Tuần 01–07' },
                  { id: 'information', label: 'Giới thiệu' },
                  { id: 'playground', label: 'Sân chơi' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTeleport(item.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer sm:px-3 ${
                    zone === item.id
                      ? 'bg-[#F59E0B] text-[#120907]'
                      : 'border border-[#FFF7ED]/18 bg-[#FFF7ED]/5 text-[#FFF7ED]/90 hover:border-[#F59E0B]/60 hover:text-[#FDE68A]'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              <span className="mx-1 hidden h-4 w-px bg-[#FFF7ED]/15 md:inline-block" aria-hidden="true" />

              <button
                type="button"
                onClick={() => {
                  appRef.current?.playUiSound();
                  setActiveModal('about');
                }}
                className="shrink-0 whitespace-nowrap rounded-full border border-[#F59E0B]/40 bg-[#2A140C] px-2.5 py-1.5 text-[11px] font-semibold text-[#FDE68A] transition-colors hover:bg-[#3A1B10] cursor-pointer sm:px-3"
              >
                Xem hồ sơ
              </button>
              <button
                type="button"
                onClick={() => {
                  appRef.current?.playUiSound();
                  setActiveModal('conclusion');
                }}
                className="shrink-0 whitespace-nowrap rounded-full border border-[#F59E0B]/40 bg-[#2A140C] px-2.5 py-1.5 text-[11px] font-semibold text-[#FDE68A] transition-colors hover:bg-[#3A1B10] cursor-pointer sm:px-3"
              >
                Tổng kết
              </button>
            </nav>
          )}
        </div>
      )}

      {/* Real Project Detail Modal (Tuần 01–07) */}
      {selectedProject && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Tuần ${selectedProject.index}: ${selectedProject.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowPdfPreview(false);
              setSelectedProjectId(null);
            }
          }}
        >
          <div
            className={`folio3d-enter flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-2xl border border-[#F59E0B]/45 bg-[#140906] text-[#FFF7ED] shadow-2xl transition-[max-width] duration-200 ${
              showPdfPreview ? 'max-w-4xl' : 'max-w-2xl'
            }`}
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#FFF7ED]/10 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
                  Tuần {selectedProject.index} · {selectedProject.categoryLabel}
                </p>
                <h2 className="mt-1 text-lg font-bold leading-snug sm:text-xl">
                  {selectedProject.title}
                </h2>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {showPdfPreview && (
                  <button
                    type="button"
                    onClick={() => setShowPdfPreview(false)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#FFF7ED]/20 bg-[#1D0E09] px-3 text-xs font-semibold text-[#FDE68A] hover:border-[#F59E0B] cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Tóm tắt
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowPdfPreview(false);
                    setSelectedProjectId(null);
                  }}
                  aria-label="Đóng chi tiết tuần"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F59E0B] text-[#120907] hover:bg-[#FBBF24] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {showPdfPreview && selectedProject.evidencePdfUrl ? (
              <div className="folio3d-modal-scroll flex-1 overflow-y-auto bg-[#0B0605] p-4 sm:p-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#FFF7ED]/75">
                  <span className="truncate font-semibold text-[#FDE68A]">
                    {selectedProject.evidencePdfName || `Bài tập tuần ${Number(selectedProject.index)}.pdf`}
                  </span>
                  <a
                    href={safeAssetUrl(selectedProject.evidencePdfUrl)}
                    download={
                      selectedProject.evidencePdfName ||
                      `bai-tap-tuan-${Number(selectedProject.index)}.pdf`
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#1D0E09] px-3 py-1 font-semibold text-[#FDE68A] hover:bg-[#F59E0B] hover:text-[#120907]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Tải PDF gốc
                  </a>
                </div>
                <PdfCanvasViewer
                  url={safeAssetUrl(selectedProject.evidencePdfUrl)}
                  fileName={
                    selectedProject.evidencePdfName ||
                    `bai-tap-tuan-${Number(selectedProject.index)}.pdf`
                  }
                  zoomed={false}
                />
              </div>
            ) : (
              <div className="folio3d-modal-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5 text-sm leading-relaxed sm:px-6">
                {selectedImages.length > 0 && (
                  <div className="overflow-hidden rounded-xl border border-[#FFF7ED]/12 bg-[#0B0503]">
                    <img
                      src={selectedImages[evidenceIndex % selectedImages.length]}
                      alt={`Minh chứng tuần ${selectedProject.index}`}
                      className="h-56 w-full object-contain sm:h-64"
                    />
                    {selectedImages.length > 1 && (
                      <div className="flex items-center justify-between border-t border-[#FFF7ED]/10 px-3 py-2 text-xs text-[#FFF7ED]/75">
                        <button
                          type="button"
                          onClick={() =>
                            setEvidenceIndex(
                              (i) => (i - 1 + selectedImages.length) % selectedImages.length,
                            )
                          }
                          className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-[#FFF7ED]/10 cursor-pointer"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" /> Trước
                        </button>
                        <span className="tabular-nums">
                          {evidenceIndex + 1} / {selectedImages.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEvidenceIndex((i) => (i + 1) % selectedImages.length)}
                          className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-[#FFF7ED]/10 cursor-pointer"
                        >
                          Sau <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                    Mô tả nhiệm vụ
                  </h3>
                  <p className="mt-1.5 text-[#FFF7ED]/88">{selectedProject.taskDescription}</p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#FFF7ED]/10 bg-[#1D0E09] p-3.5">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#F59E0B]">
                      Kết quả
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#FFF7ED]/85">
                      {selectedProject.resultNote}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#FFF7ED]/10 bg-[#1D0E09] p-3.5">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#F59E0B]">
                      Cách xử lý
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#FFF7ED]/85">
                      {selectedProject.handlingNote}
                    </p>
                  </div>
                </div>

                {selectedProject.evidencePdfUrl && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowPdfPreview(true)}
                      data-testid="folio3d-inline-pdf-btn"
                      className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-5 py-2.5 text-xs font-bold text-[#120907] transition-colors hover:bg-[#FBBF24] cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      Xem PDF trực tiếp
                    </button>
                    <a
                      href={safeAssetUrl(selectedProject.evidencePdfUrl)}
                      download={
                        selectedProject.evidencePdfName ||
                        `bai-tap-tuan-${Number(selectedProject.index)}.pdf`
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF7ED]/20 bg-[#1D0E09] px-4 py-2.5 text-xs font-semibold text-[#FDE68A] transition-colors hover:border-[#F59E0B]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Tải về
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* About Modal (Giới thiệu) */}
      {activeModal === 'about' && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Giới thiệu Nguyễn Tuấn Hưng"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModal(null);
          }}
        >
          <div className="folio3d-enter flex max-h-[86dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#F59E0B]/45 bg-[#140906] text-[#FFF7ED] shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-[#FFF7ED]/10 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
                  Giới thiệu · MSSV {profile.studentId}
                </p>
                <h2 className="mt-0.5 text-lg font-bold sm:text-xl">{profile.fullName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Đóng giới thiệu"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F59E0B] text-[#120907] hover:bg-[#FBBF24] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="folio3d-modal-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5 text-sm leading-relaxed sm:px-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <img
                  src={profile.photoUrl}
                  alt={profile.fullName}
                  className="h-40 w-32 shrink-0 rounded-xl border border-[#F59E0B]/35 object-cover"
                />
                <div className="space-y-2.5 text-[#FFF7ED]/88">
                  <p>{profile.bioPara1}</p>
                  <p>{profile.bioPara2}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {closerLookTabs.map((tab) => (
                  <div key={tab.id} className="rounded-xl border border-[#FFF7ED]/10 bg-[#1D0E09] p-3.5">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#F59E0B]">
                      {tab.index} · {tab.label}
                    </p>
                    <h3 className="mt-1 text-sm font-bold text-[#FFF7ED]">{tab.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#FFF7ED]/80">{tab.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Conclusion Modal (Tổng kết) */}
      {activeModal === 'conclusion' && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Tổng kết học phần"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModal(null);
          }}
        >
          <div className="folio3d-enter flex max-h-[86dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#F59E0B]/45 bg-[#140906] text-[#FFF7ED] shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-[#FFF7ED]/10 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
                  Tổng kết hành trình
                </p>
                <h2 className="mt-0.5 text-lg font-bold sm:text-xl">{profile.courseName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Đóng tổng kết"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F59E0B] text-[#120907] hover:bg-[#FBBF24] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="folio3d-modal-scroll flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {conclusionCards.map((card) => (
                  <div key={card.id} className="rounded-xl border border-[#FFF7ED]/10 bg-[#1D0E09] p-3.5">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#F59E0B]">
                      {card.index} · {card.kicker}
                    </p>
                    <h3 className="mt-1 text-sm font-bold text-[#FFF7ED]">{card.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#FFF7ED]/80">{card.body}</p>
                  </div>
                ))}
              </div>
              <blockquote className="rounded-xl border border-[#F59E0B]/30 bg-[#22100A] p-4 text-sm italic leading-relaxed text-[#FDE68A]">
                {profile.closingQuote}
              </blockquote>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${EMAIL}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-5 py-2 text-xs font-bold text-[#120907] hover:bg-[#FBBF24]"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Liên hệ ({EMAIL})
                </a>
                <button
                  type="button"
                  onClick={onExit}
                  className="rounded-full border border-[#FFF7ED]/25 px-5 py-2 text-xs font-semibold text-[#FFF7ED] hover:border-[#F59E0B] cursor-pointer"
                >
                  Quay lại portfolio chính
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Social External Link Banner (Facebook / Instagram) */}
      {socialPrompt && (
        <div
          className="absolute bottom-24 left-1/2 z-40 w-[min(92vw,420px)] -translate-x-1/2 rounded-2xl border border-[#F59E0B]/55 bg-[#140906]/95 p-4 text-[#FFF7ED] shadow-2xl"
          role="dialog"
          aria-label={socialPrompt.label}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#F59E0B]">
                Liên kết mạng xã hội
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-[#FFF7ED]">
                {socialPrompt.label}
              </p>
              <p className="mt-0.5 truncate font-mono text-[11px] text-[#FDE68A]/85">
                {socialPrompt.url}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSocialPrompt(null)}
              aria-label="Đóng thông báo liên kết"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#FFF7ED]/20 text-[#FFF7ED] hover:border-[#F59E0B] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <a
              href={socialPrompt.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setSocialPrompt(null)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#F59E0B] px-4 py-2 text-xs font-bold text-[#120907] hover:bg-[#FBBF24]"
            >
              <span>Mở liên kết</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setSocialPrompt(null)}
              className="rounded-full border border-[#FFF7ED]/20 px-4 py-2 text-xs font-semibold text-[#FFF7ED] hover:border-[#F59E0B] cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Folio3DApp;
