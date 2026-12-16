import { AnnotationItem, CameraAdjustments } from '../types';

export function buildCssFilter(adj: CameraAdjustments): string {
  const parts: string[] = [];
  const brightness = adj.brightness / 100;
  const contrast = adj.contrast / 100;

  if (adj.filterPreset === 'enhance') {
    parts.push(`brightness(${(brightness * 1.12).toFixed(2)})`);
    parts.push(`contrast(${(contrast * 1.32).toFixed(2)})`);
    parts.push('saturate(1.15)');
  } else if (adj.filterPreset === 'scan') {
    parts.push('grayscale(1)');
    parts.push(`brightness(${(brightness * 1.18).toFixed(2)})`);
    parts.push(`contrast(${(contrast * 1.75).toFixed(2)})`);
  } else if (adj.filterPreset === 'invert') {
    parts.push('invert(1)');
    parts.push(`brightness(${brightness.toFixed(2)})`);
    parts.push(`contrast(${contrast.toFixed(2)})`);
  } else {
    parts.push(`brightness(${brightness.toFixed(2)})`);
    parts.push(`contrast(${contrast.toFixed(2)})`);
  }

  return parts.join(' ');
}

export function drawAnnotationItem(
  ctx: CanvasRenderingContext2D,
  item: AnnotationItem,
  w: number,
  h: number
): void {
  ctx.save();

  if (item.type === 'stroke') {
    if (item.points.length < 2) {
      ctx.restore();
      return;
    }
    ctx.beginPath();
    ctx.strokeStyle = item.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = item.width * (w / 1000);
    if (item.tool === 'highlighter') {
      ctx.globalAlpha = 0.36;
      ctx.globalCompositeOperation = 'multiply';
    }
    const p0 = item.points[0];
    ctx.moveTo(p0.x * w, p0.y * h);
    for (let i = 1; i < item.points.length; i++) {
      const prev = item.points[i - 1];
      const curr = item.points[i];
      const midX = ((prev.x + curr.x) / 2) * w;
      const midY = ((prev.y + curr.y) / 2) * h;
      ctx.quadraticCurveTo(prev.x * w, prev.y * h, midX, midY);
    }
    const last = item.points[item.points.length - 1];
    ctx.lineTo(last.x * w, last.y * h);
    ctx.stroke();
  } else if (item.type === 'shape') {
    const sx = item.start.x * w;
    const sy = item.start.y * h;
    const ex = item.end.x * w;
    const ey = item.end.y * h;
    ctx.strokeStyle = item.color;
    ctx.fillStyle = item.color;
    ctx.lineWidth = item.width * (w / 1000);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (item.shape === 'rect') {
      ctx.strokeRect(sx, sy, ex - sx, ey - sy);
    } else if (item.shape === 'circle') {
      const rx = Math.abs(ex - sx) / 2;
      const ry = Math.abs(ey - sy) / 2;
      const cx = (sx + ex) / 2;
      const cy = (sy + ey) / 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(rx, 1), Math.max(ry, 1), 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (item.shape === 'arrow') {
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      const angle = Math.atan2(ey - sy, ex - sx);
      const headLen = Math.max(16, item.width * (w / 1000) * 4.2);
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(
        ex - headLen * Math.cos(angle - Math.PI / 6),
        ey - headLen * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        ex - headLen * Math.cos(angle + Math.PI / 6),
        ey - headLen * Math.sin(angle + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fill();
    }
  } else if (item.type === 'text') {
    const pxSize = Math.max(22, item.fontSize * 1.35 * (w / 1000));
    ctx.font = `400 ${pxSize}px "Patrick Hand", cursive, sans-serif`;

    const padX = Math.max(14, pxSize * 0.65);
    const padY = Math.max(10, pxSize * 0.45);
    const margin = Math.max(18, w * 0.025);
    const maxTextWidth = Math.max(180, Math.min(w * 0.72, w - margin * 2 - padX * 2));

    // Word-wrap each paragraph so long teacher comments never overflow off the notebook
    const wrappedLines: string[] = [];
    for (const rawPara of item.text.split('\n')) {
      const words = rawPara.split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        wrappedLines.push('');
        continue;
      }
      let currentLine = words[0];
      for (let i = 1; i < words.length; i++) {
        const candidate = `${currentLine} ${words[i]}`;
        if (ctx.measureText(candidate).width <= maxTextWidth) {
          currentLine = candidate;
        } else {
          wrappedLines.push(currentLine);
          currentLine = words[i];
        }
      }
      wrappedLines.push(currentLine);
    }

    const lineHeight = pxSize * 1.32;
    const actualTextW = Math.max(
      ...wrappedLines.map((l) => ctx.measureText(l).width),
      60
    );
    const boxW = Math.min(actualTextW + padX * 2, w - margin * 2);
    const boxH = wrappedLines.length * lineHeight + padY * 2;

    // Clamp box inside canvas bounds so it never clips on the right or bottom edge
    let boxX = item.x * w - padX;
    let boxY = item.y * h - pxSize - padY * 0.5;
    if (boxX + boxW > w - margin) boxX = w - margin - boxW;
    if (boxX < margin) boxX = margin;
    if (boxY + boxH > h - margin) boxY = h - margin - boxH;
    if (boxY < margin) boxY = margin;

    // Clean warm paper-tinted note card with subtle teacher-pen border
    ctx.fillStyle = 'rgba(255, 253, 247, 0.92)';
    ctx.strokeStyle = item.color;
    ctx.lineWidth = Math.max(1.8, 2 * (w / 1000));
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = item.color;
    ctx.textBaseline = 'top';
    wrappedLines.forEach((line, idx) => {
      ctx.fillText(line, boxX + padX, boxY + padY + idx * lineHeight);
    });
  } else if (item.type === 'sticker') {
    const x = item.x * w;
    const y = item.y * h;
    const baseRadius = 32 * item.scale * (w / 1000);

    if (item.stickerId === 'check' || item.stickerId === 'cross') {
      // Bold classic teacher red checkmark / cross stamp with smooth rounded outline
      ctx.font = `900 ${baseRadius * 2.1}px "Be Vietnam Pro", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(4, 6 * (w / 1000));
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.strokeText(item.symbol, x, y);
      ctx.fillStyle = item.color;
      ctx.fillText(item.symbol, x, y);
    } else {
      // Measure label FIRST so the rounded pill badge always fits the emoji + text cleanly
      const fontSize = Math.max(15, baseRadius * 0.78);
      ctx.font = `700 ${fontSize}px "Be Vietnam Pro", sans-serif`;
      const label = item.subtext ? `${item.symbol} ${item.subtext}` : item.symbol;
      const textW = ctx.measureText(label).width;
      const padX = fontSize * 0.85;
      const badgeH = fontSize * 1.95;
      const badgeW = Math.max(textW + padX * 2, badgeH * 1.6);

      // Keep badge inside canvas bounds
      const margin = 10;
      const clampedX = Math.min(Math.max(x, badgeW / 2 + margin), w - badgeW / 2 - margin);
      const clampedY = Math.min(Math.max(y, badgeH / 2 + margin), h - badgeH / 2 - margin);

      ctx.fillStyle = item.bgColor;
      ctx.strokeStyle = item.color;
      ctx.lineWidth = Math.max(2, 2.8 * (w / 1000));
      ctx.beginPath();
      ctx.roundRect(clampedX - badgeW / 2, clampedY - badgeH / 2, badgeW, badgeH, badgeH / 2);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = item.color;
      ctx.fillText(label, clampedX, clampedY + 1);
    }
  }

  ctx.restore();
}

export function renderCompositeDataUrl(params: {
  sourceEl: HTMLVideoElement | HTMLImageElement | null;
  adjustments: CameraAdjustments;
  annotations: AnnotationItem[];
  includeAnnotations?: boolean;
  mimeType?: 'image/png' | 'image/jpeg';
  quality?: number;
}): string | null {
  const {
    sourceEl,
    adjustments,
    annotations,
    includeAnnotations = true,
    mimeType = 'image/jpeg',
    quality = 0.9,
  } = params;

  if (!sourceEl) return null;

  const naturalW =
    sourceEl instanceof HTMLVideoElement ? sourceEl.videoWidth : sourceEl.naturalWidth;
  const naturalH =
    sourceEl instanceof HTMLVideoElement ? sourceEl.videoHeight : sourceEl.naturalHeight;

  if (!naturalW || !naturalH) return null;

  const isRotated90 = adjustments.rotation === 90 || adjustments.rotation === 270;
  const targetW = isRotated90 ? naturalH : naturalW;
  const targetH = isRotated90 ? naturalW : naturalH;

  // Cap max dimension to 1600px for crisp quality & fast Chromebook performance
  const maxDim = 1600;
  const scaleDown = Math.min(1, maxDim / Math.max(targetW, targetH));
  const outW = Math.round(targetW * scaleDown);
  const outH = Math.round(targetH * scaleDown);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, outW, outH);

  ctx.save();
  ctx.filter = buildCssFilter(adjustments);
  ctx.translate(outW / 2, outH / 2);
  ctx.rotate((adjustments.rotation * Math.PI) / 180);
  ctx.scale(adjustments.flipH ? -1 : 1, adjustments.flipV ? -1 : 1);

  const drawW = isRotated90 ? outH : outW;
  const drawH = isRotated90 ? outW : outH;
  ctx.drawImage(sourceEl, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  if (includeAnnotations) {
    for (const item of annotations) {
      drawAnnotationItem(ctx, item, outW, outH);
    }
  }

  return canvas.toDataURL(mimeType, quality);
}
