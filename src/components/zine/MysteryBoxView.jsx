import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Box, Lock, RotateCcw } from 'lucide-react';
import mysteryBoxCover from '../../assets/images/mystery_box_cover_1798472201785.jpg';

/**
 * 8 interlocking irregular polygon shards tiling the full sealed viewport.
 * Together they cover 100% of [0%..100%] x [0%..100%] cleanly with zero gaps.
 */
const SHARDS = [
  {
    id: 'shard-tl',
    clip: 'polygon(0% 0%, 50% 0%, 50% 50%, 0% 34%)',
    tx: '-18vw',
    ty: '-18vh',
    rot: '-14deg',
    scale: '0.88',
    delay: '0ms',
  },
  {
    id: 'shard-tr',
    clip: 'polygon(50% 0%, 100% 0%, 100% 36%, 50% 50%)',
    tx: '18vw',
    ty: '-17vh',
    rot: '13deg',
    scale: '0.88',
    delay: '15ms',
  },
  {
    id: 'shard-ml-top',
    clip: 'polygon(0% 34%, 50% 50%, 0% 68%)',
    tx: '-22vw',
    ty: '-3vh',
    rot: '-9deg',
    scale: '0.9',
    delay: '25ms',
  },
  {
    id: 'shard-mr-top',
    clip: 'polygon(50% 50%, 100% 36%, 100% 70%)',
    tx: '22vw',
    ty: '2vh',
    rot: '10deg',
    scale: '0.9',
    delay: '20ms',
  },
  {
    id: 'shard-bl-mid',
    clip: 'polygon(0% 68%, 50% 50%, 28% 100%, 0% 100%)',
    tx: '-16vw',
    ty: '19vh',
    rot: '-16deg',
    scale: '0.86',
    delay: '35ms',
  },
  {
    id: 'shard-bc-left',
    clip: 'polygon(28% 100%, 50% 50%, 56% 100%)',
    tx: '-4vw',
    ty: '24vh',
    rot: '-8deg',
    scale: '0.85',
    delay: '10ms',
  },
  {
    id: 'shard-bc-right',
    clip: 'polygon(56% 100%, 50% 50%, 78% 100%)',
    tx: '6vw',
    ty: '23vh',
    rot: '9deg',
    scale: '0.85',
    delay: '30ms',
  },
  {
    id: 'shard-br',
    clip: 'polygon(78% 100%, 50% 50%, 100% 70%, 100% 100%)',
    tx: '18vw',
    ty: '18vh',
    rot: '15deg',
    scale: '0.86',
    delay: '40ms',
  },
];

/**
 * Radial SVG hairline cracks radiating from center lock (500, 500) in 1000x1000 space.
 */
const CRACK_PATHS = [
  'M500 500 L440 410 L355 320 L230 165 L0 0',
  'M500 500 L505 385 L488 230 L500 0',
  'M500 500 L570 420 L660 315 L815 170 L1000 0',
  'M500 500 L610 470 L760 435 L1000 360',
  'M500 500 L615 555 L780 615 L1000 700',
  'M500 500 L555 620 L645 775 L780 1000',
  'M500 500 L508 650 L535 815 L560 1000',
  'M500 500 L435 615 L360 770 L280 1000',
  'M500 500 L385 555 L220 620 L0 680',
  'M500 500 L375 455 L210 400 L0 340',
  // Secondary fracture forks
  'M440 410 L390 425 L320 410',
  'M570 420 L635 390 L690 385',
  'M615 555 L650 510 L710 490',
  'M435 615 L385 605 L315 645',
  'M555 620 L605 635 L665 625',
];

function drawFourPointStar(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function MysteryBoxView({ lang = 'vi', accentHex = '#F59E0B', onOpenFolio3d }) {
  // 'sealed' | 'cracking' | 'shattering' | 'open'
  const [phase, setPhase] = useState('sealed');
  const [contentVisible, setContentVisible] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const rafRef = useRef(null);
  const timersRef = useRef([]);
  const phaseRef = useRef('sealed');

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const prefersReducedMotion = useCallback(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Spawn ambient specks for sealed state or open drifting state
  const seedAmbient = useCallback((w, h, count) => {
    const colors = ['#FDE68A', '#FCD34D', '#F59E0B', '#FEF3C7', '#FB923C'];
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(0.18 + Math.random() * 0.36),
        r: Math.random() < 0.35 ? 3.5 + Math.random() * 4.5 : 1.2 + Math.random() * 2,
        star: Math.random() < 0.35,
        color: colors[i % colors.length],
        life: 1,
        decay: 0,
        twinkleOffset: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.025 + Math.random() * 0.035,
        ambient: true,
      });
    }
    particlesRef.current = list;
  }, []);

  // Spawn explosive Gold Dust & 4-point Twinkle Stars burst from viewport center
  const spawnBurst = useCallback((w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.48;
    const colors = ['#FEF08A', '#FDE68A', '#FCD34D', '#F59E0B', '#FB923C', '#FFFBEB'];
    const burst = [];
    const total = 44;

    for (let i = 0; i < total; i++) {
      const angle = (i / total) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const speed = 2.6 + Math.random() * 6.8;
      const isStar = i % 3 === 0;
      burst.push({
        x: cx + (Math.random() - 0.5) * 24,
        y: cy + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        r: isStar ? 5 + Math.random() * 7.5 : 1.6 + Math.random() * 3.4,
        star: isStar,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.0055 + Math.random() * 0.007,
        twinkleOffset: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.06 + Math.random() * 0.06,
        ambient: false,
      });
    }

    // Keep soft ambient stars drifting behind after burst settles
    const ambient = [];
    for (let i = 0; i < 18; i++) {
      ambient.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -(0.22 + Math.random() * 0.45),
        r: i % 2 === 0 ? 4 + Math.random() * 5 : 1.4 + Math.random() * 2.2,
        star: i % 2 === 0,
        color: colors[i % colors.length],
        life: 1,
        decay: 0,
        twinkleOffset: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.03 + Math.random() * 0.04,
        ambient: true,
      });
    }

    particlesRef.current = [...ambient, ...burst];
  }, []);

  // Canvas 2D 60fps Gold Dust particle loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafPaused = false;
    let lastTs = 0;
    const spriteCache = new Map();

    const getGlowSprite = (color) => {
      let sp = spriteCache.get(color);
      if (sp) return sp;
      sp = document.createElement('canvas');
      sp.width = 24;
      sp.height = 24;
      const sctx = sp.getContext('2d');
      if (sctx) {
        const g = sctx.createRadialGradient(12, 12, 0, 12, 12, 12);
        g.addColorStop(0, color);
        g.addColorStop(0.35, color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 24, 24);
      }
      spriteCache.set(color, sp);
      return sp;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = 1;
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = width;
      canvas.height = height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (particlesRef.current.length === 0) {
        seedAmbient(width, height, 14);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let frame = 0;
    const MIN_FRAME_MS = 1000 / 30;
    const MAX_BURST_PARTICLES = 140;
    const loop = (now) => {
      if (document.hidden || rafPaused) {
        rafRef.current = null;
        lastTs = 0;
        return;
      }
      if (lastTs !== 0 && now - lastTs < MIN_FRAME_MS) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }
      const dtSec = lastTs === 0 ? 1 / 30 : Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      const dtScale = dtSec * 60;
      lastTs = now;
      frame += dtScale;
      ctx.clearRect(0, 0, width, height);

      if (particlesRef.current.length > MAX_BURST_PARTICLES) {
        particlesRef.current.splice(0, particlesRef.current.length - MAX_BURST_PARTICLES);
      }

      const next = [];
      for (let i = 0; i < particlesRef.current.length; i++) {
        const p = particlesRef.current[i];
        if (p.ambient) {
          p.x += p.vx * dtScale;
          p.y += p.vy * dtScale;
          if (p.y < -16) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -16) p.x = width + 12;
          if (p.x > width + 16) p.x = -12;

          const baseAlpha = phaseRef.current === 'open' ? 0.8 : 0.48;
          const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame * p.twinkleSpeed + p.twinkleOffset));
          const alpha = baseAlpha * pulse;
          if (p.star) {
            drawFourPointStar(ctx, p.x, p.y, p.r * (0.75 + 0.35 * pulse), p.color, alpha);
          } else {
            ctx.globalAlpha = alpha;
            const sprite = getGlowSprite(p.color);
            const size = p.r * 2.4;
            ctx.drawImage(sprite, p.x - size / 2, p.y - size / 2, size, size);
            ctx.globalAlpha = 1;
          }
          next.push(p);
        } else {
          // Explosive gold dust physics: air drag + gentle upward ember float
          const drag = Math.pow(0.965, dtScale);
          p.vx *= drag;
          p.vy = p.vy * drag - 0.045 * dtScale;
          p.x += p.vx * dtScale;
          p.y += p.vy * dtScale;
          p.life -= p.decay * dtScale;

          if (p.life > 0.02) {
            const blink = 0.55 + 0.45 * Math.sin(frame * p.twinkleSpeed + p.twinkleOffset);
            const alpha = Math.max(0, Math.min(1, p.life * blink));
            if (p.star) {
              drawFourPointStar(ctx, p.x, p.y, p.r * (0.65 + 0.45 * p.life), p.color, alpha);
            } else {
              const sprite = getGlowSprite(p.color);
              const size = p.r * (0.6 + 0.4 * p.life) * 4.2;
              ctx.globalAlpha = alpha;
              ctx.drawImage(sprite, p.x - size / 2, p.y - size / 2, size, size);
              ctx.globalAlpha = 1;
            }
            next.push(p);
          }
        }
      }
      particlesRef.current = next;
      rafRef.current = window.requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (document.hidden && rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        lastTs = 0;
      } else if (!document.hidden && !rafRef.current && !rafPaused) {
        lastTs = performance.now();
        rafRef.current = window.requestAnimationFrame(loop);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    rafRef.current = window.requestAnimationFrame(loop);

    return () => {
      rafPaused = true;
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      spriteCache.clear();
      clearTimers();
    };
  }, [clearTimers, prefersReducedMotion, seedAmbient]);

  const handleUnseal = () => {
    if (phase !== 'sealed') return;
    clearTimers();

    if (prefersReducedMotion()) {
      setContentVisible(true);
      setPhase('open');
      return;
    }

    // Phase 1 (0ms -> 260ms): Lock shake + golden hairline cracks
    setPhase('cracking');

    // Phase 2 (260ms -> 980ms): 8 polygon shards shatter + Canvas 2D Gold Dust burst
    const t1 = window.setTimeout(() => {
      setPhase('shattering');
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        spawnBurst(rect.width, rect.height);
      }
    }, 260);

    // Phase 3 (500ms -> 1100ms): Reveal content & warm glow WHILE shards finish dissolving
    const t2 = window.setTimeout(() => {
      setContentVisible(true);
    }, 500);

    // Unmount shard overlay cleanly after every shard has reached opacity 0
    const t3 = window.setTimeout(() => {
      setPhase('open');
    }, 1020);

    timersRef.current = [t1, t2, t3];
  };

  const handleReseal = () => {
    clearTimers();
    setContentVisible(false);
    setPhase('sealed');
    const canvas = canvasRef.current;
    if (canvas && !prefersReducedMotion()) {
      const rect = canvas.getBoundingClientRect();
      seedAmbient(rect.width, rect.height, 14);
    }
  };

  const isRevealed = contentVisible;
  const showOverlay = phase !== 'open';
  const showCracks = phase === 'cracking' || phase === 'shattering';
  const isShattering = phase === 'shattering';

  const copy =
    lang === 'vi'
      ? {
          sealedTitle: 'MYSTERY BOX',
          sealedHint: 'NHẤN ĐỂ MỞ',
          sealedAria: 'Mở niêm phong Mystery Box để khám phá bản đồ 3D ẩn bên trong',
          kickerOpen: 'Mục ẩn · Thế giới 3D tương tác',
          titleMain: 'Mystery',
          titleAccent: 'Box',
          descriptionOpen:
            'Bên trong niêm phong là một thế giới thu nhỏ có thể tự lái xe khám phá: dạo qua ngã tư tượng điêu khắc ULIS, thử ném bowling và xem lại trọn bộ 7 tuần bài tập.',
          highlights: [
            { num: '01', label: 'Tượng ULIS low-poly' },
            { num: '02', label: 'Sân chơi & bowling' },
            { num: '03', label: '7 tuần trên bản đồ' },
          ],
          exploreCta: 'Khám phá bản đồ 3D',
          resealBtn: 'Đóng niêm phong',
          shortcutPrefix: 'Hoặc nhấn',
          alt: 'Mô hình hộp mở để lộ thế giới lái xe 3D thu nhỏ tông cam đất nung với xe và các bệ tượng ULIS',
        }
      : {
          sealedTitle: 'MYSTERY BOX',
          sealedHint: 'CLICK TO UNSEAL',
          sealedAria: 'Break the Mystery Box seal to reveal the hidden 3D driving world inside',
          kickerOpen: 'Hidden chapter · Interactive 3D world',
          titleMain: 'Mystery',
          titleAccent: 'Box',
          descriptionOpen:
            'Behind the seal sits a playable miniature driving world: cruise past the ULIS low-poly sculptures, try the bowling lane, and revisit all seven weekly stops.',
          highlights: [
            { num: '01', label: 'ULIS low-poly statues' },
            { num: '02', label: 'Bowling playground' },
            { num: '03', label: '7 weekly stops' },
          ],
          exploreCta: 'Explore 3D map',
          resealBtn: 'Close seal',
          shortcutPrefix: 'Or press',
          alt: 'An opened dark espresso mystery box revealing a warm terracotta miniature 3D driving diorama with car and pedestals',
        };

  return (
    <section
      id="mystery-box"
      aria-label="Mystery Box"
      className="no-print relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#F6EFE7] px-4 py-14 transition-colors duration-300 dark:bg-[#070403] sm:px-8 sm:py-16"
    >
      {/* Full-screen radial amber-gold glow emerging behind the revealed content */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-700 ${
          isRevealed || isShattering ? 'mystery-bloom-open opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 64% 58% at 50% 48%, rgba(254, 240, 138, 0.28) 0%, rgba(245, 158, 11, 0.2) 34%, rgba(180, 83, 9, 0.08) 60%, transparent 82%)',
        }}
      />

      {/* PHASE 3: Revealed Full-Screen Content (100% hidden while sealed) */}
      <div
        aria-hidden={!isRevealed}
        className={`relative z-10 mx-auto w-full max-w-[1160px] ${
          isRevealed ? 'pointer-events-auto' : 'pointer-events-none select-none'
        }`}
      >
        <div
          className={`obsidian-glass optics-card relative overflow-hidden rounded-3xl border border-[#B45309]/28 shadow-[0_32px_84px_-32px_rgba(28,16,13,0.45)] transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-[#F59E0B]/30 dark:shadow-[0_36px_96px_-28px_rgba(0,0,0,0.92)] ${
            isRevealed ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-8 scale-[0.94] opacity-0'
          }`}
        >
          {/* Corner re-seal control */}
          {isRevealed && (
            <button
              type="button"
              onClick={handleReseal}
              className="absolute top-4 right-4 z-30 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#FDE68A]/35 bg-[#0A0504]/92 px-4 py-1.5 text-xs font-medium text-[#FFF7ED]/92 transition-[border-color,background-color,color] duration-150 hover:border-[#FCD34D]/80 hover:bg-[#1C100D]/95 hover:text-[#FDE68A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.resealBtn}</span>
            </button>
          )}

          <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
            {/* Opened diorama photograph */}
            <div
              style={{ '--reveal-delay': isRevealed ? '120ms' : '0ms' }}
              className={`mystery-reveal-item relative overflow-hidden bg-[#0A0504] md:col-span-6 ${
                isRevealed ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
              }`}
            >
              {!imgFailed ? (
                <img
                  src={mysteryBoxCover}
                  alt={copy.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="aspect-[4/3] h-full w-full object-cover object-center md:aspect-auto md:min-h-[440px]"
                />
              ) : (
                <div className="flex aspect-[4/3] h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#1C100D] via-[#0D0706] to-[#3B1D0E] text-[#FDE68A] md:aspect-auto md:min-h-[440px]">
                  <Box className="h-12 w-12 opacity-85" aria-hidden="true" />
                  <span className="font-serif-accent text-3xl font-bold tracking-tight">
                    Mystery Box
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070403]/50 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#070403]/45"
              />
            </div>

            {/* Editorial panel & primary 3D map launch */}
            <div className="flex flex-col justify-between p-7 pt-14 sm:p-10 md:col-span-6 md:pt-12 lg:p-12">
              <div>
                <p
                  style={{ '--reveal-delay': isRevealed ? '200ms' : '0ms' }}
                  className={`mystery-reveal-item font-mono-tabular text-[11px] font-medium uppercase tracking-[0.22em] text-[#B45309] dark:text-[#FBBF24] ${
                    isRevealed ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                  }`}
                >
                  {copy.kickerOpen}
                </p>

                <h1
                  style={{ '--reveal-delay': isRevealed ? '270ms' : '0ms' }}
                  className={`mystery-reveal-item halation-heading mt-3 font-serif-accent text-4xl font-bold tracking-[-0.02em] text-balance text-[#1C100D] dark:text-[#FFF7ED] sm:text-5xl ${
                    isRevealed ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                  }`}
                >
                  {copy.titleMain}{' '}
                  <span className="italic" style={{ color: accentHex }}>
                    {copy.titleAccent}
                  </span>
                </h1>

                <p
                  style={{ '--reveal-delay': isRevealed ? '340ms' : '0ms' }}
                  className={`mystery-reveal-item mt-5 max-w-xl text-[15px] leading-[1.8] text-[#1C100D]/76 dark:text-[#FFF7ED]/76 ${
                    isRevealed ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                  }`}
                >
                  {copy.descriptionOpen}
                </p>

                {/* Clean unboxed editorial list */}
                <div
                  style={{ '--reveal-delay': isRevealed ? '410ms' : '0ms' }}
                  className={`mystery-reveal-item mt-8 grid grid-cols-1 gap-4 border-t border-[#B45309]/18 pt-6 dark:border-[#F59E0B]/18 sm:grid-cols-3 ${
                    isRevealed ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                  }`}
                >
                  {copy.highlights.map((item) => (
                    <div key={item.num} className="flex items-baseline gap-2.5 sm:flex-col sm:gap-1.5">
                      <span className="font-mono-tabular text-xs font-semibold tracking-[0.14em] text-[#B45309] dark:text-[#FBBF24]">
                        {item.num}
                      </span>
                      <span className="text-[13.5px] font-medium leading-snug text-[#1C100D]/88 dark:text-[#FFF7ED]/88">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{ '--reveal-delay': isRevealed ? '490ms' : '0ms' }}
                className={`mystery-reveal-item mt-9 flex flex-wrap items-center gap-4 ${
                  isRevealed ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
              >
                <button
                  type="button"
                  tabIndex={isRevealed ? 0 : -1}
                  onClick={onOpenFolio3d}
                  data-testid="easter-egg-folio3d-btn"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full border border-[#FDE68A]/65 bg-gradient-to-r from-[#B45309] via-[#D97706] to-[#F59E0B] px-7 py-3 text-[14px] font-semibold text-[#0D0706] whitespace-nowrap shrink-0 shadow-[0_10px_32px_rgba(245,158,11,0.38)] transition-[transform,filter,box-shadow] duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_14px_40px_rgba(252,211,77,0.48)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF7ED] dark:focus-visible:ring-offset-[#0D0706] cursor-pointer"
                >
                  <span>{copy.exploreCta}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                <span className="hidden items-center gap-1.5 text-xs text-[#1C100D]/55 dark:text-[#FFF7ED]/55 sm:inline-flex">
                  <span>{copy.shortcutPrefix}</span>
                  <kbd className="rounded border border-[#B45309]/30 bg-[#FFF7ED]/60 px-2 py-0.5 font-mono-tabular text-[10.5px] font-medium text-[#B45309] dark:border-[#F59E0B]/30 dark:bg-[#0D0706]/80 dark:text-[#FDE68A]">
                    Alt + P
                  </kbd>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PHASE 1 & 2: Full-Screen Sealed Obsidian Layer + 8 Shattering Polygon Shards + Hairline Cracks */}
      {showOverlay && (
        <div
          className={`absolute inset-0 z-20 overflow-hidden ${
            isShattering ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          {/* 8 Polygon Glass Shards tiling 100% of the sealed viewport */}
          {SHARDS.map((shard) => (
            <div
              key={shard.id}
              aria-hidden="true"
              style={{
                clipPath: shard.clip,
                '--tx': shard.tx,
                '--ty': shard.ty,
                '--rot': shard.rot,
                '--s': shard.scale,
                '--delay': shard.delay,
              }}
              className={`absolute inset-0 bg-[radial-gradient(ellipse_78%_70%_at_50%_46%,#1E120C_0%,#0F0806_56%,#060302_100%)] ${
                isShattering ? 'mystery-shard-fly' : ''
              }`}
            >
              {/* Subtle brass hairline edge glow visible while shattering */}
              {isShattering && (
                <div className="absolute inset-0 bg-gradient-to-br from-[#FDE68A]/18 via-transparent to-[#F59E0B]/16" />
              )}
            </div>
          ))}

          {/* Fine 1px antique brass perimeter frame + 4 corner glow dots (fades during shatter) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-4 rounded-2xl border border-[#F59E0B]/38 transition-opacity duration-300 sm:inset-7 ${
              isShattering ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <span className="absolute -top-1 -left-1 h-2 w-2 rounded-full bg-[#FCD34D] shadow-[0_0_10px_rgba(252,211,77,0.9)]" />
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-[#FCD34D] shadow-[0_0_10px_rgba(252,211,77,0.9)]" />
            <span className="absolute -bottom-1 -left-1 h-2 w-2 rounded-full bg-[#F59E0B] shadow-[0_0_10px_rgba(245,158,11,0.85)]" />
            <span className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full bg-[#F59E0B] shadow-[0_0_10px_rgba(245,158,11,0.85)]" />
          </div>

          {/* Phase 1: Radial SVG golden hairline cracks radiating from center lock */}
          {showCracks && (
            <svg
              viewBox="0 0 1000 1000"
              preserveAspectRatio="none"
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
                isShattering ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {CRACK_PATHS.map((d, idx) => (
                <path
                  key={idx}
                  d={d}
                  fill="none"
                  stroke={idx % 2 === 0 ? '#FCD34D' : '#F59E0B'}
                  strokeWidth={idx < 10 ? 2.2 : 1.3}
                  strokeLinecap="round"
                  pathLength="1"
                  className="mystery-crack-line"
                  style={{
                    '--crack-delay': `${(idx % 5) * 22}ms`,
                  }}
                />
              ))}
            </svg>
          )}

          {/* Full-screen clickable seal button (Enter / Space / Click) */}
          <button
            type="button"
            aria-expanded={isRevealed}
            aria-label={copy.sealedAria}
            onClick={handleUnseal}
            className={`group absolute inset-0 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F59E0B] cursor-pointer ${
              isShattering ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {/* Warm breathing amber halo (radial gradient, zero CSS blur filter) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.28)_0%,rgba(245,158,11,0.08)_45%,transparent_72%)] transition-transform duration-300 sm:h-96 sm:w-96 ${
                phase === 'cracking' ? 'scale-150' : 'mystery-seal-breathe group-hover:scale-125'
              }`}
            />

            {/* Sculpted round amber lock medallion */}
            <div
              className={`relative flex h-20 w-20 items-center justify-center rounded-full border border-[#FDE68A]/80 bg-gradient-to-b from-[#FDE68A] via-[#D97706] to-[#78350F] text-[#271005] shadow-[0_12px_36px_rgba(0,0,0,0.8),0_0_32px_rgba(245,158,11,0.52)] transition-transform duration-250 sm:h-24 sm:w-24 ${
                phase === 'cracking'
                  ? 'mystery-lock-shake brightness-125 shadow-[0_0_64px_rgba(252,211,77,0.95)]'
                  : 'group-hover:scale-110'
              }`}
            >
              <Lock className="h-8 w-8 sm:h-9 sm:w-9" aria-hidden="true" />
            </div>

            {/* Wide-tracked minimal title & quiet unseal hint */}
            <span className="relative mt-7 font-display text-3xl font-bold tracking-[0.28em] text-[#FFF7ED] sm:text-5xl">
              {copy.sealedTitle}
            </span>
            <span className="relative mt-3 font-mono-tabular text-xs font-medium uppercase tracking-[0.28em] text-[#FDE68A]/78 transition-colors duration-200 group-hover:text-[#FDE68A]">
              {copy.sealedHint}
            </span>
          </button>
        </div>
      )}

      {/* Gold Dust & 4-Point Twinkle Stars Canvas 2D layer (always on top, click-through) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      />
    </section>
  );
}
export default MysteryBoxView;
