export type FilterPreset = 'natural' | 'enhance' | 'scan' | 'invert';

export interface CameraAdjustments {
  rotation: number; // 0, 90, 180, 270
  flipH: boolean;
  flipV: boolean;
  zoom: number; // 1 to 4
  panX: number;
  panY: number;
  filterPreset: FilterPreset;
  brightness: number; // 50 to 180, default 100
  contrast: number; // 50 to 200, default 100
  spotlight: boolean;
}

export type ToolType =
  | 'pan'
  | 'pen'
  | 'highlighter'
  | 'circle'
  | 'rect'
  | 'arrow'
  | 'text'
  | 'sticker'
  | 'eraser';

export interface StickerDef {
  id: string;
  label: string;
  symbol: string;
  subtext?: string;
  color: string;
  bgColor: string;
}

export interface Point {
  x: number; // Normalized 0..1 relative to stage logical canvas
  y: number;
}

export type AnnotationItem =
  | {
      id: string;
      type: 'stroke';
      tool: 'pen' | 'highlighter';
      color: string;
      width: number;
      points: Point[];
    }
  | {
      id: string;
      type: 'shape';
      shape: 'circle' | 'rect' | 'arrow';
      color: string;
      width: number;
      start: Point;
      end: Point;
    }
  | {
      id: string;
      type: 'text';
      color: string;
      fontSize: number;
      x: number;
      y: number;
      text: string;
    }
  | {
      id: string;
      type: 'sticker';
      stickerId: string;
      symbol: string;
      subtext?: string;
      color: string;
      bgColor: string;
      x: number;
      y: number;
      scale: number;
    };

export type SubjectType =
  | 'Toán'
  | 'Tiếng Việt'
  | 'Chính tả'
  | 'Tập làm văn'
  | 'Tự nhiên & Xã hội'
  | 'Tiếng Anh';

export type GradeLevel = 'Lớp 1' | 'Lớp 2' | 'Lớp 3' | 'Lớp 4' | 'Lớp 5';

export type RatingTT27 = 'HTT' | 'HT' | 'CHT';

export interface AIFeedbackItem {
  question: string;
  studentWork: string;
  status: 'correct' | 'partial' | 'incorrect';
  explanation: string;
}

export type GeminiModelOption =
  | 'auto'
  | 'gemini-4-hydrogen'
  | 'gemini-3.5-flash-lite'
  | 'gemini-4-neon'
  | 'gemini-3.1-flash-lite';

export interface AIGradingResult {
  transcription: string;
  ratingTT27: RatingTT27;
  suggestedScore: string;
  summary: string;
  items: AIFeedbackItem[];
  teacherComments: string[];
  presentationNote: string;
  modelUsed?: string;
}

export interface GradedSubmission {
  id: string;
  studentName: string;
  className: string;
  subject: SubjectType;
  gradeLevel: GradeLevel;
  ratingTT27: RatingTT27;
  score: string;
  comment: string;
  imageDataUrl: string;
  createdAt: number;
}

export const STICKERS: StickerDef[] = [
  { id: 'check', label: 'Đúng', symbol: '✓', color: '#dc2626', bgColor: 'rgba(254, 226, 226, 0.92)' },
  { id: 'cross', label: 'Sai', symbol: '✗', color: '#dc2626', bgColor: 'rgba(254, 226, 226, 0.92)' },
  { id: 'star', label: 'Ngôi sao', symbol: '★', subtext: 'Giỏi lắm!', color: '#d97706', bgColor: 'rgba(254, 243, 199, 0.94)' },
  { id: 'flower', label: 'Hoa điểm 10', symbol: '🌸', subtext: '10 điểm', color: '#db2777', bgColor: 'rgba(252, 231, 243, 0.94)' },
  { id: 'thumbsup', label: 'Khen ngợi', symbol: '👍', subtext: 'Rất tốt!', color: '#059669', bgColor: 'rgba(209, 250, 229, 0.94)' },
  { id: 'careful', label: 'Lưu ý', symbol: '💡', subtext: 'Xem lại nhé', color: '#2563eb', bgColor: 'rgba(219, 234, 254, 0.94)' },
];

export const RATING_LABELS: Record<RatingTT27, { full: string; badge: string; colorClass: string }> = {
  HTT: {
    full: 'Hoàn thành tốt',
    badge: 'HTT',
    colorClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
  HT: {
    full: 'Hoàn thành',
    badge: 'HT',
    colorClass: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  },
  CHT: {
    full: 'Chưa hoàn thành',
    badge: 'CHT',
    colorClass: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  },
};
