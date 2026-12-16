/**
 * Generates a realistic Vietnamese elementary school notebook page (vở ô ly)
 * so teachers can test annotation, enhancement filters, and AI grading even without a webcam plugged in.
 */
export function generateSampleNotebookDataUrl(): string {
  const width = 1280;
  const height = 900;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Slight warm paper background (like real notebook under classroom lighting)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#f4efe6');
  bgGrad.addColorStop(0.5, '#fbf8f2');
  bgGrad.addColorStop(1, '#ece5d8');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle notebook grid (vở ô ly tiểu học)
  const grid = 32;
  ctx.strokeStyle = 'rgba(100, 149, 237, 0.22)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += grid) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += grid) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Red vertical margin line
  ctx.strokeStyle = 'rgba(220, 70, 70, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(148, 0);
  ctx.lineTo(148, height);
  ctx.stroke();

  // Simulated student handwriting (purple-blue fountain pen ink - mực tím tiểu học)
  ctx.fillStyle = '#3b2c85';
  ctx.font = 'italic 30px "Patrick Hand", cursive, sans-serif';
  ctx.fillText('Thứ Tư, ngày 16 tháng 12 năm 2026', 180, 92);

  ctx.font = 'bold 34px "Patrick Hand", cursive, sans-serif';
  ctx.fillStyle = '#2d1e6b';
  ctx.fillText('Họ và tên: Nguyễn Minh An — Lớp 3A', 180, 148);

  ctx.fillStyle = '#b91c1c';
  ctx.font = 'bold 38px "Patrick Hand", cursive, sans-serif';
  ctx.fillText('TOÁN: LUYỆN TẬP PHÉP NHÂN, CHIA', 340, 218);

  // Underline title
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(340, 228);
  ctx.lineTo(860, 228);
  ctx.stroke();

  ctx.fillStyle = '#312e81';
  ctx.font = '32px "Patrick Hand", cursive, sans-serif';

  // Exercise 1: Mental math (with 1 deliberate mistake for AI & teacher to catch!)
  ctx.fillText('Bài 1: Tính nhẩm:', 180, 294);
  ctx.fillText('a) 24 x 3 = 72', 220, 354);
  ctx.fillText('b) 15 x 4 = 60', 620, 354);
  ctx.fillText('c) 84 : 4 = 21', 220, 414);
  ctx.fillText('d) 36 x 2 = 62', 620, 414); // Deliberate mistake: 36 x 2 = 72!

  // Exercise 2: Word problem
  ctx.fillText('Bài 2: Có 5 hộp bút, mỗi hộp có 12 cái bút. Hỏi có tất cả bao nhiêu cái bút?', 180, 502);

  ctx.fillStyle = '#1e3a8a';
  ctx.fillText('Bài giải', 520, 566);
  ctx.fillText('Số cái bút có tất cả là:', 220, 626);
  ctx.fillText('12 x 5 = 60 (cái bút)', 320, 686);
  ctx.fillText('Đáp số: 60 cái bút.', 360, 746);

  // Subtle shadow vignette to mimic webcam overhead lighting
  const radGrad = ctx.createRadialGradient(width / 2, height / 2, 260, width / 2, height / 2, 760);
  radGrad.addColorStop(0, 'rgba(0,0,0,0)');
  radGrad.addColorStop(1, 'rgba(30,20,10,0.14)');
  ctx.fillStyle = radGrad;
  ctx.fillRect(0, 0, width, height);

  return canvas.toDataURL('image/jpeg', 0.92);
}
