import React, { useMemo, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FolderOpen,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { GradedSubmission, RATING_LABELS, RatingTT27 } from '../types';
import { exportSubmissionsToCSV } from '../utils/storage';

interface GalleryDrawerProps {
  submissions: GradedSubmission[];
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const GalleryDrawer: React.FC<GalleryDrawerProps> = ({
  submissions,
  onDelete,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [filterRating, setFilterRating] = useState<RatingTT27 | 'ALL'>('ALL');
  const [previewItem, setPreviewItem] = useState<GradedSubmission | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return submissions.filter((s) => {
      if (filterRating !== 'ALL' && s.ratingTT27 !== filterRating) return false;
      if (!q) return true;
      return (
        s.studentName.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q) ||
        s.subject.toLowerCase().includes(q) ||
        s.comment.toLowerCase().includes(q)
      );
    });
  }, [submissions, query, filterRating]);

  const downloadImage = (item: GradedSubmission) => {
    const a = document.createElement('a');
    a.href = item.imageDataUrl;
    const safeName = item.studentName.replace(/\s+/g, '_');
    a.download = `BaiCham_${safeName}_${item.subject}.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-xl bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-sm font-bold text-white">
                Hồ sơ bài đã chấm ({submissions.length})
              </h2>
              <p className="text-[11px] text-slate-400">
                Lưu cục bộ ngay trên trình duyệt Chrome OS
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => exportSubmissionsToCSV(filtered)}
              disabled={filtered.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-xs font-bold transition cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Xuất CSV / Excel
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="p-4 border-b border-slate-800 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên học sinh, lớp, môn..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
          <div className="flex items-center gap-1">
            {(['ALL', 'HTT', 'HT', 'CHT'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setFilterRating(r)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  filterRating === r
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {r === 'ALL' ? 'Tất cả' : r}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-12">
              <FolderOpen className="w-10 h-10 text-slate-600 mb-3" />
              <p className="text-sm font-semibold text-slate-300">Chưa có bài chấm nào</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Sau khi soi vở và chấm bằng bút/sticker, nhấn nút “Lưu bài” trên thanh công cụ để
                lưu vào đây.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 p-3 rounded-xl bg-slate-800/60 border border-slate-700/80 hover:border-slate-600 transition"
              >
                <button
                  onClick={() => setPreviewItem(item)}
                  className="w-28 h-20 rounded-lg overflow-hidden bg-slate-950 border border-slate-700 shrink-0 cursor-pointer"
                >
                  <img
                    src={item.imageDataUrl}
                    alt={item.studentName}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-xs text-white truncate">
                      {item.studentName}{' '}
                      <span className="text-slate-400 font-normal">({item.className})</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold border shrink-0 ${
                        RATING_LABELS[item.ratingTT27].colorClass
                      }`}
                    >
                      {item.ratingTT27}
                      {item.score ? ` • ${item.score}` : ''}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {item.subject} • {new Date(item.createdAt).toLocaleString('vi-VN')}
                  </div>
                  {item.comment && (
                    <p className="text-[11px] text-slate-200 line-clamp-2">“{item.comment}”</p>
                  )}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => downloadImage(item)}
                      className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-700 hover:bg-slate-600 text-[11px] text-slate-100 font-medium cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      Tải ảnh gửi phụ huynh
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="p-1 rounded-md text-rose-400 hover:bg-rose-500/15 cursor-pointer ml-auto"
                      title="Xóa bài này"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Lightbox Preview */}
      {previewItem && (
        <div
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-60 bg-black/90 flex items-center justify-center p-6 cursor-pointer"
        >
          <img
            src={previewItem.imageDataUrl}
            alt={previewItem.studentName}
            className="max-w-full max-h-full rounded-xl shadow-2xl border border-slate-700"
          />
        </div>
      )}
    </div>
  );
};
