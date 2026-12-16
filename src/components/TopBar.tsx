import React, { useState } from 'react';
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
  SwitchCamera,
  MoreVertical,
  FileText,
} from 'lucide-react';

interface TopBarProps {
  cameras: MediaDeviceInfo[];
  selectedCameraId: string;
  onSelectCamera: (deviceId: string) => void;
  onRefreshCameras: () => void;
  onSwitchFacingMode: () => void;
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
  onSwitchFacingMode,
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="relative h-14 shrink-0 bg-slate-900/95 border-b border-slate-800 px-2 sm:px-3 flex items-center justify-between gap-1.5 sm:gap-2 select-none z-30">
      {/* Left: Brand + Camera / Source Selector */}
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        <div className="flex items-center gap-2 sm:pr-2 sm:border-r sm:border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md shadow-amber-500/20 shrink-0">
            <BookOpen className="w-4.5 h-4.5 text-slate-950 stroke-[2.5]" />
          </div>
          <div className="hidden md:block leading-tight">
            <div className="font-extrabold text-sm tracking-tight text-white">
              SoiBài <span className="text-amber-400">Studio</span>
            </div>
            <div className="text-[10px] text-slate-400 font-medium">
              Soi &amp; Chấm bài Tiểu học
            </div>
          </div>
        </div>

        {/* Camera dropdown (desktop/tablet) */}
        <div className="hidden sm:flex items-center gap-1 bg-slate-800/80 border border-slate-700/80 rounded-lg px-2 py-1">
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
            className="bg-transparent text-xs text-slate-100 font-medium focus:outline-none max-w-[130px] lg:max-w-[190px] truncate cursor-pointer"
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
            className="p-1 text-slate-400 hover:text-white rounded transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile quick switch front/back camera button */}
        <button
          onClick={() => {
            if (sourceMode !== 'webcam') {
              onSwitchToWebcam();
            } else {
              onSwitchFacingMode();
            }
          }}
          title={
            sourceMode !== 'webcam'
              ? 'Mở lại Camera'
              : 'Đổi Camera trước / sau'
          }
          className="flex sm:hidden p-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-amber-400 border border-slate-700/80 transition cursor-pointer"
        >
          <SwitchCamera className="w-4 h-4" />
        </button>

        {/* Upload image button (always accessible including phones!) */}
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
          title="Mở ảnh hoặc chụp ảnh bài làm từ thiết bị"
          className="flex items-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/70 transition cursor-pointer"
        >
          <Upload className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-sky-400" />
          <span className="hidden lg:inline">Mở ảnh</span>
        </button>

        <button
          onClick={onLoadSample}
          title="Dùng trang vở mẫu để thử chấm bài"
          className={`hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
            sourceMode === 'sample'
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border-slate-700/70'
          }`}
        >
          <span>Vở mẫu</span>
        </button>
      </div>

      {/* Center: Freeze / Live & Save primary actions */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {sourceMode === 'webcam' && (
          <button
            onClick={onToggleFreeze}
            title="Đóng băng / Tiếp tục hình ảnh (Phím Space)"
            className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-sm transition cursor-pointer ${
              isFrozen
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-amber-400/20'
                : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
            }`}
          >
            {isFrozen ? (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span className="hidden md:inline">Đang giữ hình (Tiếp tục)</span>
                <span className="md:hidden">Tiếp tục</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span className="hidden md:inline">Đóng băng để chấm</span>
                <span className="md:hidden">Giữ hình</span>
              </>
            )}
          </button>
        )}

        <button
          onClick={onOpenSaveModal}
          title="Lưu bài đã chấm vào hồ sơ lớp"
          className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-lg text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 transition cursor-pointer shadow-sm"
        >
          <Save className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          <span className="hidden sm:inline">Lưu bài</span>
        </button>

        <button
          onClick={onQuickDownload}
          title="Tải nhanh ảnh PNG bài đã chấm về máy"
          className="hidden md:flex p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/70 transition cursor-pointer"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>

      {/* Right: AI Panel, Gallery, Heart Support Icon, Zoom, Fullscreen */}
      <div className="flex items-center gap-1 sm:gap-1.5">
        <button
          onClick={onToggleAIPanel}
          title="Trợ lý AI chấm bài & gợi ý lời phê (Gemini)"
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
            showAIPanel
              ? 'bg-violet-500 text-white border-violet-400 shadow-md shadow-violet-500/25'
              : 'bg-violet-500/15 hover:bg-violet-500/25 text-violet-300 border-violet-500/40'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">AI Chấm bài</span>
          <span className="sm:hidden">AI</span>
        </button>

        <button
          onClick={onToggleGallery}
          title="Thư viện bài đã chấm & xuất Excel/CSV"
          className={`relative flex items-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
            showGallery
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/70'
          }`}
        >
          <FolderOpen className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          <span className="hidden lg:inline">Hồ sơ</span>
          {savedCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold">
              {savedCount}
            </span>
          )}
        </button>

        {/* Heart icon only (no text) */}
        <button
          onClick={onToggleAbout}
          title="Giới thiệu, tác quyền & ủng hộ dự án"
          aria-label="Giới thiệu, tác quyền và ủng hộ dự án"
          className="p-2 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-500/35 transition cursor-pointer"
        >
          <Heart className="w-4 h-4 fill-pink-400 text-pink-400" />
        </button>

        <button
          onClick={onToggleShortcuts}
          title="Phím tắt nhanh"
          className="hidden lg:flex p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/70 transition cursor-pointer"
        >
          <Keyboard className="w-4 h-4" />
        </button>

        {/* Quick Zoom Controls right next to Fullscreen (tablet & desktop) */}
        <div className="hidden md:flex items-center bg-slate-800/90 border border-slate-700/80 rounded-lg p-0.5">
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
          className="hidden sm:flex p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/70 transition cursor-pointer"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        {/* Overflow menu for smaller screens */}
        <div className="relative xl:hidden">
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            title="Thêm tùy chọn"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/70 transition cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {mobileMenuOpen && (
            <>
              <div
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 z-40"
              />
              <div className="absolute right-0 top-11 w-52 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-1.5 z-50 space-y-1">
                <button
                  onClick={() => {
                    onLoadSample();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  Mở Vở mẫu tiểu học
                </button>
                <button
                  onClick={() => {
                    onQuickDownload();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-sky-400" />
                  Tải ảnh PNG bài chấm
                </button>
                <button
                  onClick={() => {
                    onSwitchFacingMode();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <SwitchCamera className="w-3.5 h-3.5 text-emerald-400" />
                  Đổi Camera trước / sau
                </button>
                <button
                  onClick={() => {
                    onResetZoom();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5 text-amber-300" />
                  Đặt lại Zoom ({Math.round(zoom * 100)}%)
                </button>
                <button
                  onClick={() => {
                    onToggleFullscreen();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5 text-slate-300" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5 text-slate-300" />
                  )}
                  {isFullscreen ? 'Thoát toàn màn hình' : 'Chiếu toàn màn hình'}
                </button>
                <button
                  onClick={() => {
                    onToggleShortcuts();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <Keyboard className="w-3.5 h-3.5 text-slate-300" />
                  Phím tắt nhanh
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
