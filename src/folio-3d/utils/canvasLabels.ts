import * as THREE from 'three';

const FONT_FAMILY = "'Be Vietnam Pro', system-ui, -apple-system, sans-serif";

function createCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  opts?: { isAlphaMap?: boolean; colorSpace?: THREE.ColorSpace },
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);
  draw(ctx, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  if (!opts?.isAlphaMap) {
    texture.colorSpace = opts?.colorSpace ?? THREE.SRGBColorSpace;
  }
  texture.needsUpdate = true;
  return texture;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current) lines.push(current);

  if (lines.length === maxLines && words.join(' ') !== lines.join(' ')) {
    const last = lines[maxLines - 1];
    let trimmed = last;
    while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1).trimEnd();
    }
    lines[maxLines - 1] = `${trimmed}…`;
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function makeBlockFaceTexture(
  letter: string,
  opts?: { bg?: string; fg?: string; accent?: string },
): THREE.CanvasTexture {
  const bg = opts?.bg ?? '#FFF7ED';
  const fg = opts?.fg ?? '#1C0D08';
  const accent = opts?.accent ?? '#F59E0B';
  return createCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm bevel border
    ctx.strokeStyle = accent;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    ctx.fillStyle = fg;
    ctx.font = `800 132px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, w / 2, h / 2 + 8);
  });
}

export function makeBannerTexture(
  text: string,
  opts?: { width?: number; height?: number; bg?: string; fg?: string; border?: string; fontSize?: number },
): THREE.CanvasTexture {
  const width = opts?.width ?? 1024;
  const height = opts?.height ?? 220;
  return createCanvasTexture(width, height, (ctx, w, h) => {
    drawRoundedRect(ctx, 8, 8, w - 16, h - 16, 24);
    ctx.fillStyle = opts?.bg ?? '#1C0D08';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = opts?.border ?? '#F59E0B';
    ctx.stroke();

    ctx.fillStyle = opts?.fg ?? '#FFF7ED';
    ctx.font = `800 ${opts?.fontSize ?? 78}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 4);
  });
}

export function makeIntroGroundLabelTexture(
  lines: string[],
  opts?: { width?: number; height?: number; fontSize?: number; color?: string; align?: CanvasTextAlign },
): THREE.CanvasTexture {
  const width = opts?.width ?? 1024;
  const height = opts?.height ?? 320;
  const fontSize = opts?.fontSize ?? 44;
  return createCanvasTexture(width, height, (ctx, w, h) => {
    ctx.fillStyle = opts?.color ?? '#FFF7ED';
    ctx.font = `800 ${fontSize}px ${FONT_FAMILY}`;
    ctx.textAlign = opts?.align ?? 'center';
    ctx.textBaseline = 'middle';
    const lineHeight = fontSize * 1.38;
    const totalH = lineHeight * lines.length;
    const startY = (h - totalH) / 2 + lineHeight / 2;
    const x = opts?.align === 'left' ? 32 : w / 2;
    lines.forEach((line, idx) => {
      ctx.fillText(line, x, startY + idx * lineHeight);
    });
  });
}

export function makeProjectFloorTexture(opts: {
  index: string;
  category: string;
  title: string;
  viewed?: boolean;
}): THREE.CanvasTexture {
  return createCanvasTexture(1024, 512, (ctx, w, h) => {
    // Semi-transparent warm plaque baked onto floor with high contrast
    ctx.fillStyle = 'rgba(20, 9, 6, 0.72)';
    drawRoundedRect(ctx, 20, 20, w - 40, h - 40, 28);
    ctx.fill();

    ctx.strokeStyle = opts.viewed ? '#FBBF24' : 'rgba(255, 247, 237, 0.65)';
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, 20, 20, w - 40, h - 40, 28);
    ctx.stroke();

    // Top badge: TUẦN XX · CATEGORY
    ctx.fillStyle = '#F59E0B';
    ctx.font = `800 44px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`TUẦN ${opts.index}`, 64, 58);

    ctx.fillStyle = 'rgba(253, 230, 138, 0.88)';
    ctx.font = `700 28px ${FONT_FAMILY}`;
    ctx.fillText(opts.category.toUpperCase(), 64, 118);

    if (opts.viewed) {
      ctx.fillStyle = '#F59E0B';
      drawRoundedRect(ctx, w - 250, 58, 186, 52, 26);
      ctx.fill();
      ctx.fillStyle = '#120907';
      ctx.font = `800 24px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ĐÃ XEM ✓', w - 157, 85);
    }

    // Divider line
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(64, 174);
    ctx.lineTo(w - 64, 174);
    ctx.stroke();

    // Main title (wrapped up to 2 lines)
    ctx.fillStyle = '#FFF7ED';
    ctx.font = `700 44px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const lines = wrapTextLines(ctx, opts.title, w - 128, 2);
    lines.forEach((line, idx) => {
      ctx.fillText(line, 64, 206 + idx * 62);
    });

    // Bottom hint
    ctx.fillStyle = '#FDE68A';
    ctx.font = `700 28px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('LÁI VÀO Ô & NHẤN ENTER ĐỂ XEM CHI TIẾT / PDF', 64, h - 56);
  });
}

export function makeAreaPadLabelTexture(label: string): THREE.CanvasTexture {
  return createCanvasTexture(512, 140, (ctx, w, h) => {
    ctx.fillStyle = '#FFF7ED';
    ctx.font = `800 44px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2 + 2);
  });
}

export function makeInfoPlaqueTexture(opts: {
  fullName: string;
  studentId: string;
  major: string;
  school: string;
  courseName: string;
}): THREE.CanvasTexture {
  return createCanvasTexture(1024, 512, (ctx, w, h) => {
    drawRoundedRect(ctx, 20, 20, w - 40, h - 40, 28);
    ctx.fillStyle = 'rgba(20, 9, 6, 0.80)';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#F59E0B';
    ctx.stroke();

    ctx.fillStyle = '#F59E0B';
    ctx.font = `700 30px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`GIỚI THIỆU · MSSV ${opts.studentId} · QH2026`, 64, 62);

    ctx.fillStyle = '#FFF7ED';
    ctx.font = `800 68px ${FONT_FAMILY}`;
    ctx.fillText(opts.fullName, 64, 118);

    ctx.fillStyle = '#FDE68A';
    ctx.font = `600 32px ${FONT_FAMILY}`;
    const majorLines = wrapTextLines(ctx, opts.major, w - 128, 2);
    majorLines.forEach((line, i) => ctx.fillText(line, 64, 218 + i * 44));

    ctx.fillStyle = 'rgba(255, 247, 237, 0.88)';
    ctx.font = `500 26px ${FONT_FAMILY}`;
    const schoolLines = wrapTextLines(ctx, opts.school, w - 128, 2);
    schoolLines.forEach((line, i) => ctx.fillText(line, 64, 314 + i * 38));

    ctx.fillStyle = 'rgba(245, 158, 11, 0.92)';
    ctx.font = `600 25px ${FONT_FAMILY}`;
    const courseLines = wrapTextLines(ctx, `Học phần: ${opts.courseName}`, w - 128, 2);
    courseLines.forEach((line, i) => ctx.fillText(line, 64, 396 + i * 34));
  });
}

export function makeConclusionFloorTexture(quote: string): THREE.CanvasTexture {
  return createCanvasTexture(1024, 360, (ctx, w, h) => {
    drawRoundedRect(ctx, 18, 18, w - 36, h - 36, 24);
    ctx.fillStyle = 'rgba(20, 9, 6, 0.72)';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
    ctx.stroke();

    ctx.fillStyle = '#F59E0B';
    ctx.font = `800 30px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('TỔNG KẾT HÀNH TRÌNH HỌC PHẦN', w / 2, 54);

    ctx.fillStyle = '#FFF7ED';
    ctx.font = `600 34px ${FONT_FAMILY}`;
    const lines = wrapTextLines(ctx, quote, w - 120, 3);
    lines.forEach((line, i) => {
      ctx.fillText(line, w / 2, 126 + i * 52);
    });
  });
}

export function makeKeyIconTexture(keyLabel: string): THREE.CanvasTexture {
  return createCanvasTexture(192, 192, (ctx, w, h) => {
    drawRoundedRect(ctx, 18, 18, w - 36, h - 36, 28);
    ctx.fillStyle = '#1C0D08';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#F59E0B';
    ctx.stroke();

    ctx.fillStyle = '#FDE68A';
    ctx.font = `800 ${keyLabel.length > 2 ? 40 : 62}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(keyLabel, w / 2, h / 2 + 4);
  });
}

export function makeKeyHintTexture(text: string): THREE.CanvasTexture {
  return createCanvasTexture(512, 128, (ctx, w, h) => {
    drawRoundedRect(ctx, 8, 16, w - 16, h - 32, 24);
    ctx.fillStyle = 'rgba(20, 9, 6, 0.85)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
    ctx.stroke();

    ctx.fillStyle = '#FFF7ED';
    ctx.font = `800 36px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 2);
  });
}
