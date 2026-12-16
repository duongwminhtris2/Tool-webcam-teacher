import React, { useState } from 'react';
import { Save, X } from 'lucide-react';
import {
  GradeLevel,
  GradedSubmission,
  RATING_LABELS,
  RatingTT27,
  SubjectType,
} from '../types';

interface SaveSubmissionModalProps {
  previewDataUrl: string;
  defaultSubject: SubjectType;
  defaultGradeLevel: GradeLevel;
  defaultRating?: RatingTT27;
  defaultScore?: string;
  defaultComment?: string;
  onSave: (submission: GradedSubmission) => void;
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

export const SaveSubmissionModal: React.FC<SaveSubmissionModalProps> = ({
  previewDataUrl,
  defaultSubject,
  defaultGradeLevel,
  defaultRating = 'HTT',
  defaultScore = '',
  defaultComment = '',
  onSave,
  onClose,
}) => {
  const [studentName, setStudentName] = useState('');
  const [className, setClassName] = useState('3A');
  const [subject, setSubject] = useState<SubjectType>(defaultSubject);
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>(defaultGradeLevel);
  const [ratingTT27, setRatingTT27] = useState<RatingTT27>(defaultRating);
  const [score, setScore] = useState(defaultScore);
  const [comment, setComment] = useState(defaultComment);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: crypto.randomUUID(),
      studentName: studentName.trim() || 'Học sinh chưa ghi tên',
      className: className.trim() || gradeLevel,
      subject,
      gradeLevel,
      ratingTT27,
      score: score.trim(),
      comment: comment.trim(),
      imageDataUrl: previewDataUrl,
      createdAt: Date.now(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Lưu bài đã chấm vào hồ sơ lớp</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Preview Image */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-slate-400">
              Ảnh bài đã chấm (gồm nét bút &amp; sticker)
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-950 aspect-[4/3] flex items-center justify-center">
              <img
                src={previewDataUrl}
                alt="Xem trước bài chấm"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Student & Grading Metadata */}
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Họ và tên học sinh *
              </label>
              <input
                type="text"
                autoFocus
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="VD: Nguyễn Minh An"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Lớp</label>
                <input
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="VD: 3A"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Khối</label>
                <select
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value as GradeLevel)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Môn học</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as SubjectType)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Điểm (nếu có)
                </label>
                <input
                  type="text"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  placeholder="VD: 9/10"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>

            {/* TT27 Rating */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Đánh giá theo Thông tư 27
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['HTT', 'HT', 'CHT'] as RatingTT27[]).map((r) => (
                  <button
                    type="button"
                    key={r}
                    onClick={() => setRatingTT27(r)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      ratingTT27 === r
                        ? RATING_LABELS[r].colorClass + ' ring-1 ring-white/40'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Lời nhận xét của giáo viên
              </label>
              <textarea
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="VD: Con trình bày sạch đẹp, cần cẩn thận hơn ở phép nhân câu d nhé!"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400 resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Lưu vào hồ sơ
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
