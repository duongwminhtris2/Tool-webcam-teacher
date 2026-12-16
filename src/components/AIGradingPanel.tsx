import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Sparkles,
  Stamp,
  X,
  ExternalLink,
  Check,
} from 'lucide-react';
import {
  AIGradingResult,
  GeminiModelOption,
  GradeLevel,
  RATING_LABELS,
  SubjectType,
} from '../types';

interface AIGradingPanelProps {
  apiKey: string;
  onChangeApiKey: (key: string) => void;
  modelPreference: GeminiModelOption;
  onChangeModelPreference: (m: GeminiModelOption) => void;
  subject: SubjectType;
  onChangeSubject: (s: SubjectType) => void;
  gradeLevel: GradeLevel;
  onChangeGradeLevel: (g: GradeLevel) => void;
  referenceAnswer: string;
  onChangeReferenceAnswer: (val: string) => void;
  isGrading: boolean;
  error: string | null;
  result: AIGradingResult | null;
  onRunGrading: () => void;
  onStampCommentToCanvas: (comment: string) => void;
  onClose: () => void;
}

const SUBJECTS: SubjectType[] = [
  'Toán',
  'Tiếng Việt',
  'Chính tả',
  'Tập làm văn',
  'Tự nhiên & Xã hội',
  'Tiếng Anh',
];

const GRADES: GradeLevel[] = ['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'];

const MODEL_OPTIONS: { value: GeminiModelOption; label: string }[] = [
  { value: 'auto', label: 'Tự động (tự chuyển model khi 503 quá tải)' },
  { value: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (nhanh, ổn định)' },
  { value: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (cân bằng)' },
  { value: 'gemini-4-neon', label: 'Gemini 4 Neon (suy luận sâu)' },
  { value: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite (siêu nhẹ)' },
];

export const AIGradingPanel: React.FC<AIGradingPanelProps> = ({
  apiKey,
  onChangeApiKey,
  modelPreference,
  onChangeModelPreference,
  subject,
  onChangeSubject,
  gradeLevel,
  onChangeGradeLevel,
  referenceAnswer,
  onChangeReferenceAnswer,
  isGrading,
  error,
  result,
  onRunGrading,
  onStampCommentToCanvas,
  onClose,
}) => {
  const [showKey, setShowKey] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1600);
  };

  return (
    <>
      {/* Backdrop on mobile / tablet overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] z-30 lg:hidden"
      />
      <aside className="fixed inset-y-0 right-0 w-full max-w-[360px] lg:static lg:w-96 lg:max-w-none shrink-0 bg-slate-900 border-l border-slate-800 flex flex-col h-full z-40 lg:z-20 overflow-hidden shadow-2xl lg:shadow-none">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/95">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-violet-500/20 border border-violet-500/40 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-violet-300" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-tight">
              Trợ lý AI Chấm Bài
            </h2>
            <p className="text-[11px] text-slate-400">
              Đọc chữ viết tay &amp; gợi ý Thông tư 27
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* API Key Box */}
        <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/70 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              Gemini API Key (lưu tại trình duyệt)
            </label>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-[10px] text-sky-400 hover:underline flex items-center gap-0.5"
            >
              Lấy key miễn phí
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => onChangeApiKey(e.target.value)}
              placeholder="Dán AIza... vào đây (tùy chọn)"
              className="w-full bg-slate-950/90 border border-slate-700 rounded-lg pl-3 pr-9 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Công cụ soi bài &amp; vẽ chấm vẫn chạy 100% offline không cần key. Khi có key, ảnh chỉ
            gửi trực tiếp tới Gemini để chấm bài và không lưu trên máy chủ.
          </p>
        </div>

        {/* Model Preference */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
            Mô hình AI chấm bài
          </label>
          <select
            value={modelPreference}
            onChange={(e) => onChangeModelPreference(e.target.value as GeminiModelOption)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-violet-400"
          >
            {MODEL_OPTIONS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        {/* Grade & Subject Selectors */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Khối lớp</label>
            <select
              value={gradeLevel}
              onChange={(e) => onChangeGradeLevel(e.target.value as GradeLevel)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-violet-400"
            >
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Môn học</label>
            <select
              value={subject}
              onChange={(e) => onChangeSubject(e.target.value as SubjectType)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-violet-400"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional Reference Answer */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
            Đáp án / Yêu cầu tham khảo (không bắt buộc)
          </label>
          <textarea
            rows={2}
            value={referenceAnswer}
            onChange={(e) => onChangeReferenceAnswer(e.target.value)}
            placeholder="Ví dụ: Bài 1d đáp án 72; chú ý kiểm tra lời giải và đơn vị..."
            className="w-full bg-slate-800/80 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-violet-400 resize-none"
          />
        </div>

        {/* Primary Analyze Button */}
        <button
          onClick={onRunGrading}
          disabled={isGrading}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-400 hover:to-indigo-400 disabled:opacity-60 text-white font-bold text-xs shadow-lg shadow-violet-500/20 flex items-center justify-center gap-2 transition cursor-pointer"
        >
          {isGrading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>AI đang đọc chữ &amp; chấm bài...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Chấm bài từ khung hình hiện tại</span>
            </>
          )}
        </button>

        {/* Error Box */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 leading-relaxed">
            {error}
          </div>
        )}

        {/* AI Grading Result */}
        {result && (
          <div className="space-y-3.5 pt-1">
            {/* Rating Banner */}
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border ${
                    RATING_LABELS[result.ratingTT27].colorClass
                  }`}
                >
                  {RATING_LABELS[result.ratingTT27].badge} — {RATING_LABELS[result.ratingTT27].full}
                </span>
                <span className="text-xs font-bold text-amber-300 bg-amber-400/15 px-2 py-0.5 rounded-md border border-amber-400/30">
                  {result.suggestedScore}
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{result.summary}</p>
              {result.presentationNote && (
                <p className="text-[11px] text-slate-400 italic">
                  ✍️ Trình bày: {result.presentationNote}
                </p>
              )}
              {result.modelUsed && (
                <p className="text-[10px] text-slate-500">
                  Chấm bởi: <span className="font-mono text-slate-400">{result.modelUsed}</span>
                </p>
              )}
            </div>

            {/* Per-item Breakdown */}
            {result.items.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Chi tiết từng câu
                </h3>
                {result.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/70 space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-slate-100">{item.question}</span>
                      {item.status === 'correct' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : item.status === 'partial' ? (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                    </div>
                    <div className="text-[11px] text-slate-300 font-mono bg-slate-950/60 px-2 py-1 rounded">
                      HS viết: {item.studentWork}
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{item.explanation}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Suggested Teacher Comments (TT27) */}
            {result.teacherComments.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Gợi ý lời phê khích lệ (nhấn để dán lên vở)
                </h3>
                {result.teacherComments.map((comment, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2"
                  >
                    <p className="text-xs text-emerald-100 leading-relaxed">“{comment}”</p>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onStampCommentToCanvas(comment)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-bold transition cursor-pointer"
                      >
                        <Stamp className="w-3 h-3" />
                        Dán lên vở
                      </button>
                      <button
                        onClick={() => handleCopy(comment, idx)}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition cursor-pointer"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            Đã chép
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Chép
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* OCR Transcription */}
            <details className="rounded-xl bg-slate-800/40 border border-slate-700/60 p-2.5">
              <summary className="text-[11px] font-semibold text-slate-400 cursor-pointer select-none">
                Xem nội dung AI đọc được từ vở
              </summary>
              <pre className="mt-2 text-[11px] text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                {result.transcription}
              </pre>
            </details>
          </div>
        )}
      </div>
    </aside>
    </>
  );
};
