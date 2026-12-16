import React from 'react';
import {
  Camera,
  FolderOpen,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  Save,
  Sparkles,
  Upload,
  BookOpen,
  Download,
  Heart,
  Keyboard,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface TopBarProps {
  cameras: MediaDeviceInfo[];
  selectedCameraId: string;
  onSelectCamera: (deviceId: string) => void;
  onRefreshCameras: () => void;
  sourceMode: 'webcam' | 'image' | 'sample';
  onSwitchToWebcam: () => void;
  onUploadImage: (file: File) => void;
  onLoadSample: () => void;
  isFrozen: boolean;
  onToggleFreeze: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  showAIPanel: boolean;
  onToggleAIPanel: () => void;
  showGallery: boolean;
  onToggleGallery: () => void;
  savedCount: number;
  onQuickDownload: () => void;
  onOpenSaveModal: () => void;
  onToggleShortcuts: () => void;
  onToggleAbout: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  cameras,
  selectedCameraId,
  onSelectCamera,
  onRefreshCameras,
  sourceMode,
  onSwitchToWebcam,
  onUploadImage,
  onLoadSample,
  isFrozen,
  onToggleFreeze,
  isFullscreen,
  onToggleFullscreen,
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  showAIPanel,
  onToggleAIPanel,
  showGallery,
  onToggleGallery,
  savedCount,
  onQuickDownload,
  onOpenSaveModal,
  onToggleShortcuts,
  onToggleAbout,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  return (
    <header className="h-14 shrink-0 bg-slate-900/95 border-b border-slate-800 px-3 flex items-center justify-between gap-2 select-none z-30">
      {/* Left: Brand + Camera / Source Selector */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex items-center gap-2 pr-2 border-r border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md shadow-amber-500/20">
            <BookOpen className="w-4.5 h-4.5 text-slate-950 stroke-[2.5]" />
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="font-extrabold text-sm tracking-tight text-white">
              SoiBài <span className="text-amber-400">Studio</span>
            </div>
            <div className="text-[10px] text-slate-400 font-medium">
              Soi &amp; Chấm bài Tiểu học
            </div>
          </div>
        </div>

        {/* Camera dropdown */}
        <div className="flex items-center gap-1 bg-slate-800/80 border border-slate-700/80 rounded-lg px-2 py-1">
          <Camera className="w-4 h-4 text-amber-400 shrink-0" />
          <select
            aria-label="Chọn webcam"
            value={sourceMode === 'webcam' ? selectedCameraId : '__non_webcam__'}
            onChange={(e) => {
              if (e.target.value !== '__non_webcam__') {
                onSelectCamera(e.target.value);
                onSwitchToWebcam();
              }
            }}
            className="bg-transparent text-xs text-slate-100 font-medium focus:outline-none max-w-[150px] sm:max-w-[200px] truncate cursor-pointer"
          >
            {cameras.length === 0 ? (
              <option value="" className="bg-slate-900">
                Chưa tìm thấy webcam
              </option>
            ) : (
              cameras.map((cam, idx) => (
                <option key={cam.deviceId} value={cam.deviceId} className="bg-slate-900">
                  {cam.label || `Camera ${idx + 1}`}
                </option>
              ))
            )}
            {sourceMode !== 'webcam' && (
              <option value="__non_webcam__" className="bg-slate-900">
                {sourceMode === 'sample' ? '📄 Vở mẫu tiểu học' : '🖼️ Ảnh tải lên'}
              </option>
            )}
          </select>
          <button
            onClick={onRefreshCameras}
            title="Làm mới danh sách camera"
            className="p-1 text-slate-400 hover:text-white rounded transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Upload image & Sample buttons */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadImage(file);
            e.target.value = '';
          }}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          title="Mở ảnh bài làm từ máy Chromebook"
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/70 transition cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5 text-sky-400" />
          <span>Mở ảnh</span>
        </button>

        <button
          onClick={onLoadSample}
          title="Dùng trang vở mẫu để thử chấm bài"
          className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
            sourceMode === 'sample'
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border-slate-700/70'
          }`}
        >
          <span>Vở mẫu</span>
        </button>
      </div>

      {/* Center: Freeze / Live primary action */}
      <div className="flex items-center gap-2">
        {sourceMode === 'webcam' && (
          <button
            onClick={onToggleFreeze}
            title="Đóng băng / Tiếp tục hình ảnh (Phím Space)"
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-sm transition cursor-pointer ${
              isFrozen
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-amber-400/20'
                : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
            }`}
          >
            {isFrozen ? (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Đang giữ hình (Tiếp tục)</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Đóng băng để chấm</span>
              </>
            )}
          </button>
        )}

        <button
          onClick={onOpenSaveModal}
          title="Lưu bài đã chấm vào hồ sơ lớp"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 transition cursor-pointer shadow-sm"
        >
          <Save className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Lưu bài</span>
        </button>

        <button
          onClick={onQuickDownload}
          title="Tải nhanh ảnh PNG bài đã chấm về máy"
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/70 transition cursor-pointer"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>

      {/* Right: AI Panel, Gallery, Shortcuts, Fullscreen */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={onToggleAIPanel}
          title="Trợ lý AI chấm bài & gợi ý lời phê (Gemini)"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
            showAIPanel
              ? 'bg-violet-500 text-white border-violet-400 shadow-md shadow-violet-500/25'
              : 'bg-violet-500/15 hover:bg-violet-500/25 text-violet-300 border-violet-500/40'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">AI Chấm bài</span>
        </button>

        <button
          onClick={onToggleGallery}
          title="Thư viện bài đã chấm & xuất Excel/CSV"
          className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
            showGallery
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/70'
          }`}
        >
          <FolderOpen className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Hồ sơ</span>
          {savedCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold">
              {savedCount}
            </span>
          )}
        </button>

        <button
          onClick={onToggleAbout}
          title="Giới thiệu, tác quyền & ủng hộ dự án"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-500/35 text-xs font-semibold transition cursor-pointer"
        >
          <Heart className="w-3.5 h-3.5 fill-pink-400 text-pink-400" />
          <span className="hidden xl:inline">Ủng hộ</span>
        </button>

        <button
          onClick={onToggleShortcuts}
          title="Phím tắt nhanh"
          className="hidden sm:flex p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/70 transition cursor-pointer"
        >
          <Keyboard className="w-4 h-4" />
        </button>

        {/* Quick Zoom Controls right next to Fullscreen */}
        <div className="flex items-center bg-slate-800/90 border border-slate-700/80 rounded-lg p-0.5">
          <button
            onClick={onZoomOut}
            disabled={zoom <= 1}
            title="Thu nhỏ"
            className="p-1.5 rounded-md text-slate-200 hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onResetZoom}
            title="Đặt lại phóng to 100% và vị trí ban đầu"
            className="px-1.5 py-1 text-[11px] font-mono font-bold text-amber-300 hover:text-amber-200 min-w-[42px] text-center cursor-pointer"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            onClick={onZoomIn}
            disabled={zoom >= 4}
            title="Phóng to (sau đó dùng công cụ Bàn tay để kéo)"
            className="p-1.5 rounded-md text-slate-200 hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={onToggleFullscreen}
          title="Chế độ chiếu toàn màn hình (Phím F)"
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/70 transition cursor-pointer"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
