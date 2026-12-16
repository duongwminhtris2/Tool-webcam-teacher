import { GradedSubmission, RATING_LABELS } from '../types';

const DB_NAME = 'soibai_studio_db';
const DB_VERSION = 1;
const STORE_NAME = 'submissions';
const API_KEY_STORAGE = 'soibai_gemini_api_key';

export function getSavedApiKey(): string {
  try {
    return localStorage.getItem(API_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function saveApiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(API_KEY_STORAGE, trimmed);
    } else {
      localStorage.removeItem(API_KEY_STORAGE);
    }
  } catch {
    // Ignore storage errors
  }
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function listSubmissions(): Promise<GradedSubmission[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as GradedSubmission[]).sort((a, b) => b.createdAt - a.createdAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveSubmission(submission: GradedSubmission): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(submission);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteSubmission(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function exportSubmissionsToCSV(submissions: GradedSubmission[]): void {
  const headers = [
    'Thời gian',
    'Họ và tên học sinh',
    'Lớp',
    'Khối',
    'Môn học',
    'Mức đánh giá (TT27)',
    'Điểm số',
    'Nhận xét của giáo viên',
  ];

  const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;

  const rows = submissions.map((s) => [
    new Date(s.createdAt).toLocaleString('vi-VN'),
    s.studentName,
    s.className,
    s.gradeLevel,
    s.subject,
    `${s.ratingTT27} (${RATING_LABELS[s.ratingTT27].full})`,
    s.score,
    s.comment,
  ]);

  const csvContent =
    '\uFEFF' + // UTF-8 BOM for Vietnamese characters in Excel / Google Sheets
    [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `Bang_Cham_Bai_Tieu_Hoc_${dateStr}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
