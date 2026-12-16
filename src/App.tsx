import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import {
  AIGradingResult,
  AnnotationItem,
  CameraAdjustments,
  GeminiModelOption,
  GradeLevel,
  GradedSubmission,
  Point,
  STICKERS,
  StickerDef,
  SubjectType,
  ToolType,
} from './types';
import { TopBar } from './components/TopBar';
import { LeftToolbar } from './components/LeftToolbar';
import { StageCanvas } from './components/StageCanvas';
import { AIGradingPanel } from './components/AIGradingPanel';
import { SaveSubmissionModal } from './components/SaveSubmissionModal';
import { GalleryDrawer } from './components/GalleryDrawer';
import { AboutSupportModal } from './components/AboutSupportModal';
import { generateSampleNotebookDataUrl } from './utils/sampleWorksheet';
import { renderCompositeDataUrl } from './utils/canvasRender';
import {
  deleteSubmission,
  getSavedApiKey,
  listSubmissions,
  saveApiKey,
  saveSubmission,
} from './utils/storage';
import { gradeStudentWorkWithAI } from './services/geminiGrading';

const DEFAULT_ADJUSTMENTS: CameraAdjustments = {
  rotation: 0,
  flipH: false,
  flipV: false,
  zoom: 1,
  panX: 0,
  panY: 0,
  filterPreset: 'natural',
  brightness: 100,
  contrast: 100,
  spotlight: false,
};

export default function App() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Camera & source state
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [sourceMode, setSourceMode] = useState<'webcam' | 'image' | 'sample'>('webcam');
  const [staticImageUrl, setStaticImageUrl] = useState<string | null>(null);
  const [isFrozen, setIsFrozen] = useState(false);
  const [frozenImageUrl, setFrozenImageUrl] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [adjustments, setAdjustments] = useState<CameraAdjustments>(DEFAULT_ADJUSTMENTS);

  // Drawing / Grading tool state
  const [activeTool, setActiveTool] = useState<ToolType>('pen');
  const [activeColor, setActiveColor] = useState<string>('#ef4444');
  const [strokeWidth, setStrokeWidth] = useState<number>(6);
  const [activeSticker, setActiveSticker] = useState<StickerDef>(STICKERS[0]);
  const [annotations, setAnnotations] = useState<AnnotationItem[]>([]);

  // Panels & Modals — default closed on mobile/small tablets so camera gets full screen
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [showGallery, setShowGallery] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [savePreviewUrl, setSavePreviewUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // AI Grading state
  const [apiKey, setApiKey] = useState<string>(() => getSavedApiKey());
  const [modelPreference, setModelPreference] = useState<GeminiModelOption>('auto');
  const [subject, setSubject] = useState<SubjectType>('Toán');
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>('Lớp 3');
  const [referenceAnswer, setReferenceAnswer] = useState('');
  const [isGrading, setIsGrading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AIGradingResult | null>(null);

  // Saved gallery state
  const [submissions, setSubmissions] = useState<GradedSubmission[]>([]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  // Load saved submissions from IndexedDB
  useEffect(() => {
    listSubmissions()
      .then(setSubmissions)
      .catch(() => {});
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const enumerateCameras = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return [];
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter((d) => d.kind === 'videoinput');
      setCameras(videoInputs);
      return videoInputs;
    } catch {
      return [];
    }
  }, []);

  const startCamera = useCallback(
    async (deviceId?: string, preferredFacing?: 'environment' | 'user') => {
      stopCamera();
      setCameraError(null);

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Trình duyệt chưa hỗ trợ truy cập camera hoặc đang chạy ở địa chỉ không phải HTTPS / localhost.'
        );
        return;
      }

      try {
        const targetFacing = preferredFacing ?? facingMode;
        const videoConstraints: MediaTrackConstraints = deviceId
          ? { deviceId: { exact: deviceId }, width: { ideal: 1920 }, height: { ideal: 1080 } }
          : { width: { ideal: 1920 }, height: { ideal: 1080 }, facingMode: targetFacing };

        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: videoConstraints,
            audio: false,
          });
        } catch {
          // Fallback to default camera constraints if high-res or facingMode fails
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        const list = await enumerateCameras();
        const activeTrack = stream.getVideoTracks()[0];
        const activeId = activeTrack?.getSettings()?.deviceId;
        if (activeId) {
          setSelectedCameraId(activeId);
        } else if (list[0]) {
          setSelectedCameraId(list[0].deviceId);
        }
      } catch (err) {
        const msg =
          err instanceof DOMException && err.name === 'NotAllowedError'
            ? 'Thầy/cô chưa cấp quyền mở Camera cho trình duyệt. Hãy bấm biểu tượng ổ khóa trên thanh địa chỉ Chrome để cho phép Camera.'
            : 'Không tìm thấy webcam đang cắm hoặc camera đang được ứng dụng khác sử dụng. Thầy/cô có thể dùng “Vở mẫu” hoặc “Mở ảnh” để chấm bài ngay.';
        setCameraError(msg);
      }
    },
    [enumerateCameras, facingMode, stopCamera]
  );

  const handleSwitchFacingMode = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacing);
    setIsFrozen(false);
    setFrozenImageUrl(null);
    setSourceMode('webcam');
    startCamera(undefined, nextFacing);
    showToast(nextFacing === 'environment' ? 'Đã chuyển sang Camera sau' : 'Đã chuyển sang Camera trước');
  };

  // Start camera on mount when in webcam mode
  useEffect(() => {
    if (sourceMode === 'webcam') {
      startCamera(selectedCameraId || undefined);
    } else {
      stopCamera();
    }
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceMode]);

  const handleSelectCamera = (deviceId: string) => {
    setSelectedCameraId(deviceId);
    setIsFrozen(false);
    setFrozenImageUrl(null);
    if (sourceMode === 'webcam') {
      startCamera(deviceId);
    }
  };

  const handleLoadSample = useCallback(() => {
    const sampleUrl = generateSampleNotebookDataUrl();
    setStaticImageUrl(sampleUrl);
    setSourceMode('sample');
    setIsFrozen(false);
    setFrozenImageUrl(null);
    setAnnotations([]);
    setAiResult(null);
    setAiError(null);
    showToast('Đã mở trang vở mẫu Toán lớp 3 (có sẵn 1 phép tính sai để thử!)');
  }, [showToast]);

  const handleUploadImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setStaticImageUrl(reader.result);
        setSourceMode('image');
        setIsFrozen(false);
        setFrozenImageUrl(null);
        setAnnotations([]);
        setAiResult(null);
        setAiError(null);
        showToast(`Đã mở ảnh: ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleFreeze = useCallback(() => {
    if (sourceMode !== 'webcam') return;
    if (isFrozen) {
      setIsFrozen(false);
      setFrozenImageUrl(null);
    } else {
      const video = videoRef.current;
      if (!video || !video.videoWidth) return;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        setFrozenImageUrl(canvas.toDataURL('image/jpeg', 0.95));
        setIsFrozen(true);
      }
    }
  }, [isFrozen, sourceMode]);

  const getActiveMediaElement = (): HTMLVideoElement | HTMLImageElement | null => {
    if (sourceMode === 'webcam' && !isFrozen) {
      return videoRef.current;
    }
    return imageRef.current;
  };

  const handleQuickDownload = () => {
    const dataUrl = renderCompositeDataUrl({
      sourceEl: getActiveMediaElement(),
      adjustments,
      annotations,
      includeAnnotations: true,
      mimeType: 'image/png',
    });
    if (!dataUrl) {
      showToast('Chưa có hình ảnh để tải xuống.');
      return;
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `SoiBai_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.png`;
    a.click();
    showToast('Đã tải ảnh bài chấm về máy!');
  };

  const handleOpenSaveModal = () => {
    const dataUrl = renderCompositeDataUrl({
      sourceEl: getActiveMediaElement(),
      adjustments,
      annotations,
      includeAnnotations: true,
      mimeType: 'image/jpeg',
      quality: 0.88,
    });
    if (!dataUrl) {
      showToast('Chưa có hình ảnh bài làm để lưu.');
      return;
    }
    setSavePreviewUrl(dataUrl);
  };

  const handleSaveSubmission = async (sub: GradedSubmission) => {
    await saveSubmission(sub);
    const updated = await listSubmissions();
    setSubmissions(updated);
    setSavePreviewUrl(null);
    showToast(`Đã lưu bài chấm của ${sub.studentName}!`);
  };

  const handleDeleteSubmission = async (id: string) => {
    await deleteSubmission(id);
    setSubmissions((prev) => prev.filter((item) => item.id !== id));
    showToast('Đã xóa bài chấm khỏi hồ sơ.');
  };

  const handleRunAIGrading = async () => {
    setAiError(null);
    const dataUrl = renderCompositeDataUrl({
      sourceEl: getActiveMediaElement(),
      adjustments,
      annotations,
      includeAnnotations: false, // Send clean student work (with rotation/enhance filters) to AI
      mimeType: 'image/jpeg',
      quality: 0.88,
    });

    if (!dataUrl) {
      setAiError('Chưa có hình ảnh từ webcam hoặc ảnh bài làm. Hãy mở Camera hoặc Vở mẫu trước.');
      return;
    }

    setIsGrading(true);
    try {
      const result = await gradeStudentWorkWithAI({
        apiKey,
        imageDataUrl: dataUrl,
        subject,
        gradeLevel,
        referenceAnswer,
        modelPreference,
      });
      setAiResult(result);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Không thể kết nối Gemini AI. Vui lòng kiểm tra lại API Key và mạng Internet.'
      );
    } finally {
      setIsGrading(false);
    }
  };

  const handleEraseAt = useCallback((pt: Point) => {
    const threshold = 0.04;
    setAnnotations((prev) =>
      prev.filter((item) => {
        if (item.type === 'stroke') {
          return !item.points.some(
            (p) => Math.hypot(p.x - pt.x, p.y - pt.y) < threshold
          );
        }
        if (item.type === 'shape') {
          const cx = (item.start.x + item.end.x) / 2;
          const cy = (item.start.y + item.end.y) / 2;
          return (
            Math.hypot(item.start.x - pt.x, item.start.y - pt.y) >= threshold &&
            Math.hypot(item.end.x - pt.x, item.end.y - pt.y) >= threshold &&
            Math.hypot(cx - pt.x, cy - pt.y) >= threshold * 1.4
          );
        }
        return Math.hypot(item.x - pt.x, item.y - pt.y) >= threshold * 1.5;
      })
    );
  }, []);

  const handleStampCommentToCanvas = (comment: string) => {
    setAnnotations((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type: 'text',
        color: '#dc2626',
        fontSize: 22,
        x: 0.14,
        y: 0.8,
        text: comment,
      },
    ]);
    showToast('Đã dán lời phê viết tay lên trang vở!');
  };

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcuts for classroom flow
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleFreeze();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        setAnnotations((prev) => prev.slice(0, -1));
      } else if (e.key.toLowerCase() === 'r') {
        setAdjustments((prev) => ({ ...prev, rotation: (prev.rotation + 90) % 360 }));
      } else if (e.key.toLowerCase() === 'f') {
        handleToggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleFreeze, handleToggleFullscreen]);

  return (
    <div className="h-[100dvh] w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      <TopBar
        cameras={cameras}
        selectedCameraId={selectedCameraId}
        onSelectCamera={handleSelectCamera}
        onRefreshCameras={() => {
          enumerateCameras();
          if (sourceMode === 'webcam') startCamera(selectedCameraId || undefined);
        }}
        onSwitchFacingMode={handleSwitchFacingMode}
        sourceMode={sourceMode}
        onSwitchToWebcam={() => {
          setSourceMode('webcam');
          setIsFrozen(false);
          setFrozenImageUrl(null);
        }}
        onUploadImage={handleUploadImage}
        onLoadSample={handleLoadSample}
        isFrozen={isFrozen}
        onToggleFreeze={handleToggleFreeze}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        zoom={adjustments.zoom}
        onZoomIn={() =>
          setAdjustments((prev) => ({
            ...prev,
            zoom: Math.min(4, Number((prev.zoom + 0.25).toFixed(2))),
          }))
        }
        onZoomOut={() =>
          setAdjustments((prev) => {
            const nextZoom = Math.max(1, Number((prev.zoom - 0.25).toFixed(2)));
            return {
              ...prev,
              zoom: nextZoom,
              ...(nextZoom <= 1 ? { panX: 0, panY: 0 } : {}),
            };
          })
        }
        onResetZoom={() =>
          setAdjustments((prev) => ({ ...prev, zoom: 1, panX: 0, panY: 0 }))
        }
        showAIPanel={showAIPanel}
        onToggleAIPanel={() => setShowAIPanel((s) => !s)}
        showGallery={showGallery}
        onToggleGallery={() => setShowGallery((s) => !s)}
        savedCount={submissions.length}
        onQuickDownload={handleQuickDownload}
        onOpenSaveModal={handleOpenSaveModal}
        onToggleShortcuts={() => setShowShortcuts((s) => !s)}
        onToggleAbout={() => setShowAbout(true)}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <LeftToolbar
          activeTool={activeTool}
          onSelectTool={setActiveTool}
          activeColor={activeColor}
          onSelectColor={setActiveColor}
          strokeWidth={strokeWidth}
          onSelectWidth={setStrokeWidth}
          activeSticker={activeSticker}
          onSelectSticker={setActiveSticker}
          canUndo={annotations.length > 0}
          onUndo={() => setAnnotations((prev) => prev.slice(0, -1))}
          onClearAnnotations={() => setAnnotations([])}
          adjustments={adjustments}
          onUpdateAdjustments={(patch) =>
            setAdjustments((prev) => ({ ...prev, ...patch }))
          }
          onResetAdjustments={() => setAdjustments(DEFAULT_ADJUSTMENTS)}
        />

        <StageCanvas
          sourceMode={sourceMode}
          videoRef={videoRef}
          imageRef={imageRef}
          staticImageUrl={staticImageUrl}
          frozenImageUrl={frozenImageUrl}
          isFrozen={isFrozen}
          cameraError={cameraError}
          onRetryCamera={() => startCamera(selectedCameraId || undefined)}
          onLoadSample={handleLoadSample}
          adjustments={adjustments}
          onUpdateAdjustments={(patch) =>
            setAdjustments((prev) => ({ ...prev, ...patch }))
          }
          activeTool={activeTool}
          activeColor={activeColor}
          strokeWidth={strokeWidth}
          activeSticker={activeSticker}
          annotations={annotations}
          onAddAnnotation={(item) => setAnnotations((prev) => [...prev, item])}
          onEraseAt={handleEraseAt}
        />

        {showAIPanel && (
          <AIGradingPanel
            apiKey={apiKey}
            onChangeApiKey={(k) => {
              setApiKey(k);
              saveApiKey(k);
            }}
            modelPreference={modelPreference}
            onChangeModelPreference={setModelPreference}
            subject={subject}
            onChangeSubject={setSubject}
            gradeLevel={gradeLevel}
            onChangeGradeLevel={setGradeLevel}
            referenceAnswer={referenceAnswer}
            onChangeReferenceAnswer={setReferenceAnswer}
            isGrading={isGrading}
            error={aiError}
            result={aiResult}
            onRunGrading={handleRunAIGrading}
            onStampCommentToCanvas={handleStampCommentToCanvas}
            onClose={() => setShowAIPanel(false)}
          />
        )}
      </div>

      {/* Save Submission Modal */}
      {savePreviewUrl && (
        <SaveSubmissionModal
          previewDataUrl={savePreviewUrl}
          defaultSubject={subject}
          defaultGradeLevel={gradeLevel}
          defaultRating={aiResult?.ratingTT27 || 'HTT'}
          defaultScore={aiResult?.suggestedScore || ''}
          defaultComment={aiResult?.teacherComments?.[0] || ''}
          onSave={handleSaveSubmission}
          onClose={() => setSavePreviewUrl(null)}
        />
      )}

      {/* Saved Gallery Drawer */}
      {showGallery && (
        <GalleryDrawer
          submissions={submissions}
          onDelete={handleDeleteSubmission}
          onClose={() => setShowGallery(false)}
        />
      )}

      {/* About, Copyright & Support Modal */}
      {showAbout && <AboutSupportModal onClose={() => setShowAbout(false)} />}

      {/* Shortcuts Modal */}
      {showShortcuts && (
        <div
          onClick={() => setShowShortcuts(false)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-sm p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Phím tắt nhanh trên lớp</h3>
              <button
                onClick={() => setShowShortcuts(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {[
                ['Space', 'Đóng băng / Tiếp tục hình ảnh webcam'],
                ['R', 'Xoay trang vở 90°'],
                ['Ctrl + Z', 'Hoàn tác nét vẽ / sticker vừa chấm'],
                ['F', 'Bật / Tắt chiếu toàn màn hình'],
              ].map(([key, desc]) => (
                <div
                  key={key}
                  className="flex items-center justify-between py-1.5 border-b border-slate-800 last:border-0"
                >
                  <span className="text-slate-300">{desc}</span>
                  <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[11px] font-bold text-amber-300">
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-800/95 border border-amber-400/50 text-xs font-semibold text-amber-100 shadow-2xl backdrop-blur-md">
          {toast}
        </div>
      )}
    </div>
  );
}
