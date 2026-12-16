# SoiBài Studio — Công cụ Soi & Chấm Bài Tiểu Học (Chrome OS)

Ứng dụng web chạy trực tiếp trên trình duyệt Chrome (tối ưu cho **Chrome OS / Chromebook**), giúp giáo viên tiểu học biến webcam tích hợp hoặc webcam USB thành **máy soi bài (Document Camera)** kết hợp **bảng chấm bài trực tiếp** và **trợ lý AI đọc chữ viết tay & gợi ý lời phê theo Thông tư 27**.

## Tính năng nổi bật

1. **Máy soi bài trực tiếp (chạy 100% offline)**
   - Hỗ trợ chọn nhiều camera (webcam máy, webcam soi bài USB), hoặc mở ảnh bài làm / dùng trang **Vở mẫu** có sẵn.
   - **Đóng băng hình (`Space`)**: Giữ cố định trang vở trên màn hình chiếu để học sinh không phải cầm mỏi tay khi cô chữa bài.
   - **Làm nét trang vở**: Chế độ *Rõ nét vở*, *Scan Đen trắng*, *Đảo màu*, xoay 90° (`R`), lật ngang/dọc, phóng to Zoom 1x–4x, chỉnh độ sáng & tương phản.
   - **Đèn chiếu tập trung (Spotlight)**: Làm tối xung quanh để học sinh tập trung đúng dòng phép tính hoặc câu văn đang chữa.

2. **Bảng vẽ chấm bài & Sticker Tiểu học**
   - Bút chấm bài (đỏ, xanh dương, xanh lá, vàng, tím, đen), bút dạ quang, khoanh tròn, đóng khung, mũi tên, gõ lời phê trực tiếp lên vở, tẩy và hoàn tác (`Ctrl + Z`).
   - Bộ dấu & sticker đáng yêu: `✓ Đúng`, `✗ Sai`, `★ Giỏi lắm!`, `🌸 10 điểm`, `👍 Rất tốt!`, `💡 Xem lại nhé`.

3. **Trợ lý AI Chấm bài & Nhận xét Thông tư 27 (Tùy chọn)**
   - Sử dụng **Gemini API (`gemini-4-hydrogen`)** qua SDK chính thức `@google/genai`.
   - Đọc nội dung chữ viết tay, kiểm tra chi tiết từng câu, đề xuất mức đánh giá **HTT / HT / CHT**, và gợi ý 3 lời phê khích lệ để dán thẳng lên trang vở chỉ với 1 cú bấm.
   - Bảo mật: API Key chỉ lưu tại trình duyệt (`localStorage`), ảnh gửi trực tiếp với `store: false` không lưu trên máy chủ.

4. **Hồ sơ bài chấm & Xuất báo cáo**
   - Lưu ảnh bài đã chấm (gộp cả nét bút & sticker) theo Tên học sinh, Lớp, Môn học vào bộ nhớ trình duyệt (`IndexedDB`).
   - Tải ảnh PNG bài đã chấm để gửi Zalo phụ huynh, hoặc **Xuất bảng tổng hợp CSV** mở trực tiếp bằng Google Sheets / Excel.

## Chạy thử trên máy

```bash
npm install
npm run dev
```

## Triển khai miễn phí lên GitHub Pages để mở trên Chrome OS (HTTPS)

> **Lưu ý:** Trình duyệt Chrome trên Chrome OS yêu cầu kết nối **HTTPS** (hoặc `localhost`) để cấp quyền mở Webcam.

Dự án đã tích hợp sẵn workflow tự động xuất bản tại `.github/workflows/deploy.yml`:

1. Tạo một repository mới trên [GitHub](https://github.com/new) (chọn **Public** để dùng GitHub Pages miễn phí).
2. Mở terminal tại thư mục dự án và đẩy code lên nhánh `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: SoiBai Studio"
   git branch -M main
   git remote add origin https://github.com/<ten-tai-khoan>/<ten-repo>.git
   git push -u origin main
   ```
3. Trên trang repository GitHub, vào **Settings → Pages → Build and deployment**, ở mục **Source** chọn **GitHub Actions**.
4. Chờ khoảng 1 phút để tab **Actions** chạy xong dấu tích xanh, sau đó mở đường dẫn `https://<ten-tai-khoan>.github.io/<ten-repo>/` trực tiếp trên Chromebook.

*(Ngoài ra cũng có thể triển khai tương tự trên [Vercel](https://vercel.com) hoặc [Netlify](https://www.netlify.com) với Build command: `npm run build`, Output directory: `dist`.)*
