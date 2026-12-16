import { GoogleGenAI } from '@google/genai';
import { AIGradingResult, GeminiModelOption, GradeLevel, SubjectType } from '../types';

export interface GradeWithAIParams {
  apiKey: string;
  imageDataUrl: string;
  subject: SubjectType;
  gradeLevel: GradeLevel;
  referenceAnswer?: string;
  modelPreference?: GeminiModelOption;
}

const FALLBACK_CHAIN = [
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
  'gemini-4-neon',
  'gemini-3.1-flash-lite',
] as const;

const GRADING_SCHEMA = {
  type: 'object',
  properties: {
    transcription: {
      type: 'string',
      description: 'Nội dung bài làm học sinh đọc được từ ảnh trang vở/phiếu bài tập.',
    },
    ratingTT27: {
      type: 'string',
      enum: ['HTT', 'HT', 'CHT'],
      description:
        'Mức đánh giá theo Thông tư 27 tiểu học: HTT (Hoàn thành tốt), HT (Hoàn thành), CHT (Chưa hoàn thành).',
    },
    suggestedScore: {
      type: 'string',
      description: 'Điểm gợi ý trên thang 10 (ví dụ "9/10" hoặc "Không chấm điểm - chỉ nhận xét").',
    },
    summary: {
      type: 'string',
      description: 'Tóm tắt ngắn gọn kết quả bài làm của học sinh.',
    },
    items: {
      type: 'array',
      description: 'Chi tiết kiểm tra từng câu hoặc từng ý trong bài làm.',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string', description: 'Tên câu/bài (ví dụ: Bài 1a, Câu 2).' },
          studentWork: { type: 'string', description: 'Phần học sinh đã viết/tính.' },
          status: {
            type: 'string',
            enum: ['correct', 'partial', 'incorrect'],
            description: 'Đúng (correct), Đúng một phần/cần bổ sung (partial), hoặc Sai (incorrect).',
          },
          explanation: {
            type: 'string',
            description: 'Giải thích ngắn gọn, chỉ rõ chỗ đúng hoặc chỗ nhầm và đáp án đúng.',
          },
        },
        required: ['question', 'studentWork', 'status', 'explanation'],
      },
    },
    teacherComments: {
      type: 'array',
      description: '3 gợi ý lời phê sư phạm tiểu học ngắn gọn, tích cực, khích lệ theo Thông tư 27.',
      items: { type: 'string' },
    },
    presentationNote: {
      type: 'string',
      description: 'Nhận xét nhanh về chữ viết, trình bày vở (sạch đẹp, ngay ngắn, cần rèn nét...).',
    },
  },
  required: [
    'transcription',
    'ratingTT27',
    'suggestedScore',
    'summary',
    'items',
    'teacherComments',
    'presentationNote',
  ],
};

function isTransientOverloadError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('high demand') ||
    msg.includes('unavailable') ||
    msg.includes('overloaded') ||
    msg.includes('resource_exhausted')
  );
}

function formatFriendlyError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (lower.includes('api key') || lower.includes('401') || lower.includes('403') || lower.includes('permission')) {
    return 'API Key chưa hợp lệ hoặc chưa được bật quyền. Thầy/cô vui lòng kiểm tra lại Gemini API Key tại Google AI Studio.';
  }
  if (isTransientOverloadError(err)) {
    return 'Máy chủ AI hiện đang quá tải tạm thời (503/429). Hệ thống đã thử các model dự phòng nhưng đều bận — thầy/cô hãy chờ 5–10 giây rồi bấm chấm lại nhé.';
  }
  return raw;
}

export async function gradeStudentWorkWithAI(params: GradeWithAIParams): Promise<AIGradingResult> {
  const {
    apiKey,
    imageDataUrl,
    subject,
    gradeLevel,
    referenceAnswer,
    modelPreference = 'auto',
  } = params;

  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error('Vui lòng nhập Gemini API Key trước khi sử dụng tính năng AI chấm bài.');
  }

  // Extract base64 payload & mime type from data URL
  const match = imageDataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
  if (!match) {
    throw new Error('Không thể đọc dữ liệu ảnh từ webcam. Vui lòng thử chụp lại.');
  }
  const mimeType = match[1];
  const base64Data = match[2];

  const ai = new GoogleGenAI({ apiKey: trimmedKey });

  const systemInstruction = `Bạn là một trợ lý giáo viên Tiểu học Việt Nam tận tâm, giàu kinh nghiệm sư phạm và am hiểu Thông tư 27/2020/TT-BGDĐT về đánh giá học sinh tiểu học.
Nhiệm vụ của bạn là đọc ảnh bài làm viết tay của học sinh (từ webcam soi bài), kiểm tra cẩn thận từng phép tính, chính tả, câu văn và trình bày.
Nguyên tắc quan trọng:
- Kiểm tra phép tính thật chính xác trước khi kết luận đúng hay sai.
- Nếu ảnh mờ hoặc khuất một phần, hãy ghi rõ phần chưa nhìn rõ thay vì đoán mò.
- Lời phê phải mang tính động viên, khích lệ, nhẹ nhàng, phù hợp tâm lý học sinh tiểu học (không chê bai nặng nề).
- Luôn trả lời hoàn toàn bằng tiếng Việt chuẩn xác theo đúng JSON schema yêu cầu.`;

  const userPrompt = [
    `Hãy đọc và hỗ trợ chấm bài làm của học sinh tiểu học trong bức ảnh này.`,
    `- Khối lớp: ${gradeLevel}`,
    `- Môn học: ${subject}`,
    referenceAnswer?.trim()
      ? `- Đáp án / Yêu cầu tham khảo của giáo viên:\n${referenceAnswer.trim()}`
      : `- Không có đáp án riêng, hãy tự kiểm tra tính chính xác theo chương trình ${subject} ${gradeLevel}.`,
  ].join('\n');

  // Build list of models to try (auto tries full fallback chain; explicit model tries itself first, then fallbacks on 503)
  const modelsToTry: string[] =
    modelPreference === 'auto'
      ? [...FALLBACK_CHAIN]
      : [modelPreference, ...FALLBACK_CHAIN.filter((m) => m !== modelPreference)];

  let lastError: unknown = null;

  for (const model of modelsToTry) {
    try {
      const response = await ai.interactions.create({
        model,
        system_instruction: systemInstruction,
        input: [
          { type: 'text', text: userPrompt },
          { type: 'image', data: base64Data, mime_type: mimeType },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: GRADING_SCHEMA,
        },
        store: false,
      });

      const text = response.output_text;
      if (!text) {
        throw new Error('AI không trả về kết quả. Vui lòng thử lại với ảnh rõ nét hơn.');
      }

      const parsed = JSON.parse(text) as AIGradingResult;
      return { ...parsed, modelUsed: model };
    } catch (err) {
      lastError = err;
      // Only fall back to the next model on temporary overload / rate-limit errors
      if (isTransientOverloadError(err)) {
        continue;
      }
      throw new Error(formatFriendlyError(err));
    }
  }

  throw new Error(formatFriendlyError(lastError));
}
