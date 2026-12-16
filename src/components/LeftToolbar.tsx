import React, { useState } from 'react';
import {
  ArrowUpRight,
  Circle,
  Contrast,
  Eraser,
  FlipHorizontal2,
  FlipVertical2,
  Hand,
  Highlighter,
  PenTool,
  RotateCw,
  SlidersHorizontal,
  Square,
  Stamp,
  Sun,
  Trash2,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
  Focus,
  RotateCcw,
} from 'lucide-react';
import { CameraAdjustments, FilterPreset, STICKERS, StickerDef, ToolType } from '../types';

interface LeftToolbarProps {
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  activeColor: string;
  onSelectColor: (color: string) => void;
  strokeWidth: number;
  onSelectWidth: (width: number) => void;
  activeSticker: StickerDef;
  onSelectSticker: (sticker: StickerDef) => void;
  canUndo: boolean;
  onUndo: () => void;
  onClearAnnotations: () => void;
  adjustments: CameraAdjustments;
  onUpdateAdjustments: (patch: Partial<CameraAdjustments>) => void;
  onResetAdjustments: () => void;
}

const PEN_COLORS = [
  { name: 'Đỏ chấm bài', hex: '#ef4444' },
  { name: 'Xanh dương', hex: '#2563eb' },
  { name: 'Xanh lá', hex: '#16a34a' },
  { name: 'Vàng nổi bật', hex: '#facc15' },
  { name: 'Tím mực', hex: '#7c3aed' },
  { name: 'Đen', hex: '#0f172a' },
];

const FILTER_PRESETS: { id: FilterPreset; label: string; desc: string }[] = [
  { id: 'natural', label: 'Tự nhiên', desc: 'Màu gốc từ webcam' },
  { id: 'enhance', label: 'Rõ nét vở', desc: 'Giấy sáng, chữ đậm hơn' },
  { id: 'scan', label: 'Scan Đen trắng', desc: 'Độ tương phản cao như bản in' },
  { id: 'invert', label: 'Đảo màu', desc: 'Nền tối cho học sinh nhạy sáng' },
];

export const LeftToolbar: React.FC<LeftToolbarProps> = ({
  activeTool,
  onSelectTool,
  activeColor,
  onSelectColor,
  strokeWidth,
  onSelectWidth,
  activeSticker,
  onSelectSticker,
  canUndo,
  onUndo,
  onClearAnnotations,
  adjustments,
  onUpdateAdjustments,
  onResetAdjustments,
}) => {
  const [openPopover, setOpenPopover] = useState<'stickers' | 'camera' | null>(null);

  const toolButtons: { id: ToolType; icon: React.ReactNode; label: string }[] = [
    { id: 'pan', icon: <Hand className="w-4.5 h-4.5" />, label: 'Di chuyển / Kéo (khi Zoom)' },
    { id: 'pen', icon: <PenTool className="w-4.5 h-4.5" />, label: 'Bút chấm bài' },
    { id: 'highlighter', icon: <Highlighter className="w-4.5 h-4.5" />, label: 'Bút dạ quang tô sáng' },
    { id: 'circle', icon: <Circle className="w-4.5 h-4.5" />, label: 'Khoanh tròn lỗi / ý chính' },
    { id: 'rect', icon: <Square className="w-4.5 h-4.5" />, label: 'Đóng khung' },
    { id: 'arrow', icon: <ArrowUpRight className="w-4.5 h-4.5" />, label: 'Mũi tên chỉ dẫn' },
    { id: 'text', icon: <Type className="w-4.5 h-4.5" />, label: 'Gõ chữ lời phê lên vở' },
    { id: 'eraser', icon: <Eraser className="w-4.5 h-4.5" />, label: 'Xóa từng nét / sticker' },
  ];

  return (
    <aside className="relative w-13 sm:w-16 shrink-0 bg-slate-900/95 border-r border-slate-800 flex flex-col items-center py-2 sm:py-2.5 gap-1.5 select-none z-20 overflow-y-auto">
      {/* Drawing & Grading Tools */}
      <div className="flex flex-col items-center gap-1 w-full px-1.5">
        {toolButtons.map((btn, idx) => {
          const isActive = activeTool === btn.id;
          return (
            <React.Fragment key={btn.id}>
              <button
                onClick={() => {
                  onSelectTool(btn.id);
                  setOpenPopover(null);
                }}
                title={btn.label}
                className={`w-11 h-10 rounded-xl flex items-center justify-center transition cursor-pointer ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {btn.icon}
              </button>
              {/* Quick Zoom +/- buttons right below the Hand (Pan) tool */}
              {idx === 0 && (
                <div className="flex items-center gap-0.5 w-11 justify-between my-0.5">
                  <button
                    onClick={() =>
                      onUpdateAdjustments({
                        zoom: Math.max(1, Number((adjustments.zoom - 0.25).toFixed(2))),
                        ...(adjustments.zoom - 0.25 <= 1 ? { panX: 0, panY: 0 } : {}),
                      })
                    }
                    disabled={adjustments.zoom <= 1}
                    title="Thu nhỏ"
                    className="w-5 h-6 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                  >
                    <ZoomOut className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() =>
                      onUpdateAdjustments({
                        zoom: Math.min(4, Number((adjustments.zoom + 0.25).toFixed(2))),
                      })
                    }
                    disabled={adjustments.zoom >= 4}
                    title="Phóng to"
                    className="w-5 h-6 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                  >
                    <ZoomIn className="w-3 h-3" />
                  </button>
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* Stickers Tool */}
        <button
          onClick={() => {
            onSelectTool('sticker');
            setOpenPopover((prev) => (prev === 'stickers' ? null : 'stickers'));
          }}
          title="Đóng dấu Đúng/Sai & Sticker khen ngợi"
          className={`w-11 h-10 rounded-xl flex items-center justify-center transition cursor-pointer ${
            activeTool === 'sticker'
              ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Stamp className="w-4.5 h-4.5" />
        </button>
      </div>

      <div className="w-9 h-px bg-slate-800 my-0.5" />

      {/* Quick Color Dots */}
      <div className="grid grid-cols-2 gap-1.5 px-2">
        {PEN_COLORS.map((c) => (
          <button
            key={c.hex}
            onClick={() => onSelectColor(c.hex)}
            title={c.name}
            style={{ backgroundColor: c.hex }}
            className={`w-4.5 h-4.5 rounded-full transition cursor-pointer ${
              activeColor === c.hex
                ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110'
                : 'opacity-80 hover:opacity-100'
            }`}
          />
        ))}
      </div>

      {/* Stroke thickness */}
      <div className="flex items-center gap-1 mt-1">
        {[3, 6, 11].map((w) => (
          <button
            key={w}
            onClick={() => onSelectWidth(w)}
            title={`Độ dày nét ${w}px`}
            className={`w-4 h-4 rounded-full flex items-center justify-center cursor-pointer ${
              strokeWidth === w ? 'bg-slate-700 ring-1 ring-amber-400' : 'hover:bg-slate-800'
            }`}
          >
            <span
              className="rounded-full bg-slate-200"
              style={{ width: Math.min(w + 2, 10), height: Math.min(w + 2, 10) }}
            />
          </button>
        ))}
      </div>

      <div className="w-9 h-px bg-slate-800 my-0.5" />

      {/* Undo & Clear */}
      <div className="flex flex-col items-center gap-1 w-full px-1.5">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          title="Hoàn tác (Ctrl + Z)"
          className="w-11 h-9 rounded-xl flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={onClearAnnotations}
          disabled={!canUndo}
          title="Xóa tất cả nét vẽ & sticker"
          className="w-11 h-9 rounded-xl flex items-center justify-center text-rose-400 hover:bg-rose-500/15 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="w-9 h-px bg-slate-800 my-0.5" />

      {/* Document Camera Controls */}
      <div className="flex flex-col items-center gap-1 w-full px-1.5">
        <button
          onClick={() =>
            onUpdateAdjustments({ rotation: (adjustments.rotation + 90) % 360 })
          }
          title="Xoay trang vở 90° (Phím R)"
          className="w-11 h-9 rounded-xl flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer"
        >
          <RotateCw className="w-4 h-4" />
        </button>

        <button
          onClick={() => onUpdateAdjustments({ spotlight: !adjustments.spotlight })}
          title="Đèn chiếu tập trung (Che bớt trang vở để chữa từng dòng)"
          className={`w-11 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ${
            adjustments.spotlight
              ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/25'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Focus className="w-4 h-4" />
        </button>

        <button
          onClick={() =>
            setOpenPopover((prev) => (prev === 'camera' ? null : 'camera'))
          }
          title="Chỉnh hình ảnh: Làm nét trang vở, Lật, Zoom, Độ sáng"
          className={`w-11 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ${
            openPopover === 'camera'
              ? 'bg-slate-700 text-amber-400 ring-1 ring-amber-400/50'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Stickers Popover */}
      {openPopover === 'stickers' && (
        <div className="fixed left-[58px] sm:left-[72px] top-20 sm:top-24 w-64 max-w-[calc(100vw-68px)] bg-slate-900/98 border border-slate-700 rounded-2xl shadow-2xl p-3.5 z-40 backdrop-blur-md">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-bold text-white">Chọn dấu chấm &amp; Sticker</span>
            <button
              onClick={() => setOpenPopover(null)}
              className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
            >
              Đóng
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {STICKERS.map((st) => {
              const selected = activeSticker.id === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => {
                    onSelectSticker(st);
                    onSelectTool('sticker');
                    setOpenPopover(null);
                  }}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-left transition cursor-pointer ${
                    selected
                      ? 'bg-amber-500/20 border-amber-400 text-white'
                      : 'bg-slate-800/80 border-slate-700/80 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-base font-black shrink-0"
                    style={{ backgroundColor: st.bgColor, color: st.color }}
                  >
                    {st.symbol}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{st.label}</div>
                    {st.subtext && (
                      <div className="text-[10px] text-slate-400 truncate">{st.subtext}</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-[11px] text-slate-400">
            Nhấn trực tiếp lên bài làm học sinh để đóng dấu.
          </p>
        </div>
      )}

      {/* Camera Adjustments Popover */}
      {openPopover === 'camera' && (
        <div className="fixed left-[58px] sm:left-[72px] bottom-4 sm:bottom-6 w-72 max-w-[calc(100vw-68px)] max-h-[82dvh] overflow-y-auto bg-slate-900/98 border border-slate-700 rounded-2xl shadow-2xl p-4 z-40 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">Xử lý hình ảnh Máy soi bài</span>
            <button
              onClick={onResetAdjustments}
              className="flex items-center gap-1 text-[11px] text-amber-400 hover:text-amber-300 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Mặc định
            </button>
          </div>

          {/* Filter Presets */}
          <div>
            <div className="text-[11px] font-semibold text-slate-400 mb-1.5">
              Chế độ làm rõ trang vở
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {FILTER_PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onUpdateAdjustments({ filterPreset: p.id })}
                  title={p.desc}
                  className={`px-2.5 py-2 rounded-xl text-xs font-semibold border text-left transition cursor-pointer ${
                    adjustments.filterPreset === p.id
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-800/80 text-slate-200 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Flip & Rotate */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() =>
                onUpdateAdjustments({ rotation: (adjustments.rotation + 90) % 360 })
              }
              className="flex flex-col items-center gap-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
              <span>Xoay {adjustments.rotation}°</span>
            </button>
            <button
              onClick={() => onUpdateAdjustments({ flipH: !adjustments.flipH })}
              className={`flex flex-col items-center gap-1 py-2 rounded-xl text-[11px] font-medium cursor-pointer ${
                adjustments.flipH
                  ? 'bg-sky-500/25 text-sky-300 border border-sky-500/40'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <FlipHorizontal2 className="w-4 h-4" />
              <span>Lật ngang</span>
            </button>
            <button
              onClick={() => onUpdateAdjustments({ flipV: !adjustments.flipV })}
              className={`flex flex-col items-center gap-1 py-2 rounded-xl text-[11px] font-medium cursor-pointer ${
                adjustments.flipV
                  ? 'bg-sky-500/25 text-sky-300 border border-sky-500/40'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <FlipVertical2 className="w-4 h-4" />
              <span>Lật dọc</span>
            </button>
          </div>

          {/* Zoom */}
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
              <span className="flex items-center gap-1">
                <ZoomIn className="w-3.5 h-3.5 text-amber-400" /> Phóng to (Zoom)
              </span>
              <span className="font-mono font-bold text-amber-300">
                {adjustments.zoom.toFixed(1)}x
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  onUpdateAdjustments({
                    zoom: Math.max(1, Number((adjustments.zoom - 0.25).toFixed(2))),
                  })
                }
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min={1}
                max={4}
                step={0.1}
                value={adjustments.zoom}
                onChange={(e) => onUpdateAdjustments({ zoom: parseFloat(e.target.value) })}
                className="flex-1 accent-amber-400 cursor-pointer"
              />
              <button
                onClick={() =>
                  onUpdateAdjustments({
                    zoom: Math.min(4, Number((adjustments.zoom + 0.25).toFixed(2))),
                  })
                }
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Brightness */}
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
              <span className="flex items-center gap-1">
                <Sun className="w-3.5 h-3.5 text-amber-400" /> Độ sáng
              </span>
              <span className="font-mono">{adjustments.brightness}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={170}
              value={adjustments.brightness}
              onChange={(e) => onUpdateAdjustments({ brightness: parseInt(e.target.value, 10) })}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          {/* Contrast */}
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
              <span className="flex items-center gap-1">
                <Contrast className="w-3.5 h-3.5 text-sky-400" /> Độ tương phản
              </span>
              <span className="font-mono">{adjustments.contrast}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={190}
              value={adjustments.contrast}
              onChange={(e) => onUpdateAdjustments({ contrast: parseInt(e.target.value, 10) })}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <button
            onClick={() => setOpenPopover(null)}
            className="w-full py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            Xong
          </button>
        </div>
      )}
    </aside>
  );
};
