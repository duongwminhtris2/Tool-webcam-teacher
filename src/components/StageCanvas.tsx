import React, { useEffect, useRef, useState } from 'react';
import { CameraOff, Sparkles } from 'lucide-react';
import {
  AnnotationItem,
  CameraAdjustments,
  Point,
  StickerDef,
  ToolType,
} from '../types';
import { buildCssFilter, drawAnnotationItem } from '../utils/canvasRender';

interface StageCanvasProps {
  sourceMode: 'webcam' | 'image' | 'sample';
  videoRef: React.RefObject<HTMLVideoElement | null>;
  imageRef: React.RefObject<HTMLImageElement | null>;
  staticImageUrl: string | null;
  frozenImageUrl: string | null;
  isFrozen: boolean;
  cameraError: string | null;
  onRetryCamera: () => void;
  onLoadSample: () => void;
  adjustments: CameraAdjustments;
  onUpdateAdjustments: (patch: Partial<CameraAdjustments>) => void;
  activeTool: ToolType;
  activeColor: string;
  strokeWidth: number;
  activeSticker: StickerDef;
  annotations: AnnotationItem[];
  onAddAnnotation: (item: AnnotationItem) => void;
  onEraseAt: (pt: Point) => void;
}

export const StageCanvas: React.FC<StageCanvasProps> = ({
  sourceMode,
  videoRef,
  imageRef,
  staticImageUrl,
  frozenImageUrl,
  isFrozen,
  cameraError,
  onRetryCamera,
  onLoadSample,
  adjustments,
  onUpdateAdjustments,
  activeTool,
  activeColor,
  strokeWidth,
  activeSticker,
  annotations,
  onAddAnnotation,
  onEraseAt,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);

  const [draftItem, setDraftItem] = useState<AnnotationItem | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  // Inline text input state
  const [textInputPos, setTextInputPos] = useState<Point | null>(null);
  const [textDraft, setTextDraft] = useState('');

  // Spotlight center (normalized 0..1)
  const [spotlightPos, setSpotlightPos] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.45 });
  const [draggingSpotlight, setDraggingSpotlight] = useState(false);

  const displayImageUrl =
    sourceMode === 'webcam' ? (isFrozen ? frozenImageUrl : null) : staticImageUrl;

  // Keep drawing canvas crisp & sized to container
  useEffect(() => {
    const canvas = drawCanvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Re-render annotations whenever annotations or draftItem changes
  useEffect(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const item of annotations) {
      drawAnnotationItem(ctx, item, canvas.width, canvas.height);
    }
    if (draftItem) {
      drawAnnotationItem(ctx, draftItem, canvas.width, canvas.height);
    }
  }, [annotations, draftItem]);

  const getNormalizedPoint = (e: React.PointerEvent): Point => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return { x: 0.5, y: 0.5 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (adjustments.spotlight && activeTool === 'pan') {
      setDraggingSpotlight(true);
      setSpotlightPos(getNormalizedPoint(e));
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    if (activeTool === 'pan') {
      setIsPanning(true);
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: adjustments.panX,
        panY: adjustments.panY,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    const pt = getNormalizedPoint(e);

    if (activeTool === 'eraser') {
      onEraseAt(pt);
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    if (activeTool === 'sticker') {
      onAddAnnotation({
        id: crypto.randomUUID(),
        type: 'sticker',
        stickerId: activeSticker.id,
        symbol: activeSticker.symbol,
        subtext: activeSticker.subtext,
        color: activeSticker.color,
        bgColor: activeSticker.bgColor,
        x: pt.x,
        y: pt.y,
        scale: 1,
      });
      return;
    }

    if (activeTool === 'text') {
      setTextInputPos(pt);
      setTextDraft('');
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);

    if (activeTool === 'pen' || activeTool === 'highlighter') {
      setDraftItem({
        id: crypto.randomUUID(),
        type: 'stroke',
        tool: activeTool,
        color: activeTool === 'highlighter' ? '#fde047' : activeColor,
        width: activeTool === 'highlighter' ? Math.max(strokeWidth * 3.5, 22) : strokeWidth,
        points: [pt],
      });
    } else if (activeTool === 'circle' || activeTool === 'rect' || activeTool === 'arrow') {
      setDraftItem({
        id: crypto.randomUUID(),
        type: 'shape',
        shape: activeTool,
        color: activeColor,
        width: strokeWidth,
        start: pt,
        end: pt,
      });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingSpotlight) {
      setSpotlightPos(getNormalizedPoint(e));
      return;
    }

    if (isPanning && panStartRef.current) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      onUpdateAdjustments({
        panX: panStartRef.current.panX + dx,
        panY: panStartRef.current.panY + dy,
      });
      return;
    }

    if (activeTool === 'eraser' && e.buttons > 0) {
      onEraseAt(getNormalizedPoint(e));
      return;
    }

    if (!draftItem) return;
    const pt = getNormalizedPoint(e);

    if (draftItem.type === 'stroke') {
      setDraftItem({
        ...draftItem,
        points: [...draftItem.points, pt],
      });
    } else if (draftItem.type === 'shape') {
      setDraftItem({
        ...draftItem,
        end: pt,
      });
    }
  };

  const handlePointerUp = () => {
    if (draggingSpotlight) {
      setDraggingSpotlight(false);
      return;
    }
    if (isPanning) {
      setIsPanning(false);
      panStartRef.current = null;
      return;
    }
    if (draftItem) {
      onAddAnnotation(draftItem);
      setDraftItem(null);
    }
  };

  const commitTextAnnotation = () => {
    if (textInputPos && textDraft.trim()) {
      onAddAnnotation({
        id: crypto.randomUUID(),
        type: 'text',
        color: activeColor,
        fontSize: 24,
        x: textInputPos.x,
        y: textInputPos.y,
        text: textDraft.trim(),
      });
    }
    setTextInputPos(null);
    setTextDraft('');
  };

  const mediaTransformStyle: React.CSSProperties = {
    filter: buildCssFilter(adjustments),
    transform: `rotate(${adjustments.rotation}deg) scale(${adjustments.flipH ? -1 : 1}, ${
      adjustments.flipV ? -1 : 1
    })`,
  };

  const stageZoomTransform: React.CSSProperties = {
    transform: `translate(${adjustments.panX}px, ${adjustments.panY}px) scale(${adjustments.zoom})`,
    transformOrigin: 'center center',
  };

  const cursorClass =
    activeTool === 'pan'
      ? isPanning
        ? 'cursor-grabbing'
        : 'cursor-grab'
      : activeTool === 'text'
      ? 'cursor-text'
      : activeTool === 'sticker'
      ? 'cursor-copy'
      : 'cursor-crosshair';

  return (
    <div className="relative flex-1 bg-slate-950 overflow-hidden flex items-center justify-center p-1 sm:p-4">
      {/* Subtle desk dot grid */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Zoomable / Pannable Stage Frame — flexible on mobile portrait, 16:10 max on desktop */}
      <div
        ref={containerRef}
        style={stageZoomTransform}
        className="relative w-full h-full sm:max-w-[1280px] sm:max-h-[820px] sm:aspect-[16/10] bg-slate-900 rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl border border-slate-800 flex items-center justify-center transition-transform duration-75"
      >
        {/* Live Webcam Video */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={mediaTransformStyle}
          className={`w-full h-full object-contain transition-all duration-150 ${
            sourceMode === 'webcam' && !isFrozen && !cameraError ? 'block' : 'hidden'
          }`}
        />

        {/* Frozen frame / Uploaded image / Sample notebook */}
        {displayImageUrl && (
          <img
            ref={imageRef}
            src={displayImageUrl}
            alt="Trang bài làm học sinh"
            style={mediaTransformStyle}
            draggable={false}
            className="w-full h-full object-contain select-none transition-all duration-150"
          />
        )}

        {/* Camera Error / Permission Fallback */}
        {sourceMode === 'webcam' && cameraError && !isFrozen && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-900/95 z-10">
            <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-4">
              <CameraOff className="w-8 h-8 text-amber-400" />
            </div>
            <h3 className="text-base font-bold text-white mb-1.5">
              Không thể mở Webcam trên thiết bị này
            </h3>
            <p className="text-xs text-slate-400 max-w-md mb-5 leading-relaxed">{cameraError}</p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                onClick={onRetryCamera}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition cursor-pointer"
              >
                Thử kết nối lại Camera
              </button>
              <button
                onClick={onLoadSample}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Mở Vở mẫu tiểu học để thử ngay
              </button>
            </div>
          </div>
        )}

        {/* Spotlight / Curtain Overlay */}
        {adjustments.spotlight && (
          <div
            className="absolute inset-0 pointer-events-none z-10 transition-all duration-75"
            style={{
              background: `radial-gradient(ellipse 36% 18% at ${spotlightPos.x * 100}% ${
                spotlightPos.y * 100
              }%, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 68%, rgba(2,6,23,0.82) 100%)`,
            }}
          />
        )}

        {/* Interactive Annotation Canvas */}
        <canvas
          ref={drawCanvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`absolute inset-0 w-full h-full z-20 touch-none ${cursorClass}`}
        />

        {/* Inline Text Comment Box */}
        {textInputPos && (
          <div
            style={{
              left: `${Math.min(Math.max(textInputPos.x * 100, 5), 68)}%`,
              top: `${Math.min(Math.max(textInputPos.y * 100, 5), 80)}%`,
            }}
            className="absolute z-30 bg-white/95 border-2 border-amber-500 rounded-xl shadow-xl p-2 w-64"
          >
            <textarea
              autoFocus
              rows={2}
              value={textDraft}
              onChange={(e) => setTextDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  commitTextAnnotation();
                } else if (e.key === 'Escape') {
                  setTextInputPos(null);
                }
              }}
              placeholder="Nhập lời phê (Enter để dán)..."
              className="w-full text-xs font-semibold text-slate-900 bg-transparent focus:outline-none resize-none"
            />
            <div className="flex justify-end gap-1.5 mt-1">
              <button
                onClick={() => setTextInputPos(null)}
                className="px-2 py-0.5 text-[11px] rounded bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={commitTextAnnotation}
                className="px-2.5 py-0.5 text-[11px] rounded bg-amber-500 text-white font-bold hover:bg-amber-600 cursor-pointer"
              >
                Dán chữ
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Floating Status Pill */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-900/90 border border-slate-700/80 backdrop-blur-md px-3 py-1.5 rounded-full text-[11px] text-slate-300 shadow-lg z-20">
        <span
          className={`w-2 h-2 rounded-full ${
            sourceMode === 'webcam' && !isFrozen && !cameraError
              ? 'bg-emerald-400 animate-pulse'
              : isFrozen
              ? 'bg-amber-400'
              : 'bg-sky-400'
          }`}
        />
        <span className="font-medium">
          {sourceMode === 'webcam'
            ? isFrozen
              ? 'Đã đóng băng hình ảnh'
              : 'Đang soi trực tiếp'
            : sourceMode === 'sample'
            ? 'Trang vở mẫu Toán lớp 3'
            : 'Ảnh tải lên'}
        </span>
        {adjustments.zoom > 1 && (
          <>
            <span className="text-slate-600">•</span>
            <span className="text-amber-300 font-semibold">Zoom {adjustments.zoom.toFixed(1)}x</span>
          </>
        )}
        {adjustments.filterPreset !== 'natural' && (
          <>
            <span className="text-slate-600">•</span>
            <span className="text-sky-300 font-semibold">
              {adjustments.filterPreset === 'enhance'
                ? 'Rõ nét vở'
                : adjustments.filterPreset === 'scan'
                ? 'Scan Đen trắng'
                : 'Đảo màu'}
            </span>
          </>
        )}
        {adjustments.spotlight && (
          <>
            <span className="text-slate-600">•</span>
            <span className="text-amber-300 font-semibold">
              Đèn chiếu (chọn Bàn tay để di chuyển)
            </span>
          </>
        )}
      </div>
    </div>
  );
};
