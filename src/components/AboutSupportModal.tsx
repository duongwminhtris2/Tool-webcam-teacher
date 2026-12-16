import React, { useState } from 'react';
import { BookOpen, Check, Copy, Heart, Sparkles, X } from 'lucide-react';

interface AboutSupportModalProps {
  onClose: () => void;
}

const MOMO_PHONE = '0348482359';

export const AboutSupportModal: React.FC<AboutSupportModalProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(MOMO_PHONE).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/95">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md shadow-amber-500/20">
              <BookOpen className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white leading-tight">
                SoiBài <span className="text-amber-400">Studio</span> — Công cụ Soi &amp; Chấm Bài Tiểu Học
              </h3>
              <p className="text-[11px] text-slate-400">
                Thông tin tác quyền, lời cảm ơn &amp; ủng hộ dự án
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

        {/* Body */}
        <div className="overflow-y-auto p-5 space-y-4">
          {/* Copyright & Origin */}
          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Sparkles className="w-4 h-4" />
              <span>Tác quyền &amp; Nguồn gốc dự án</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              Dự án được xây dựng từ <strong className="text-white">ý tưởng thực tế của giáo viên tiểu học</strong> kết hợp cùng sự hỗ trợ thiết kế và lập trình từ <strong className="text-white">Trí tuệ nhân tạo (AI)</strong>, nhằm mang đến một công cụ soi bài và chấm bài trực quan, nhẹ nhàng, chạy trực tiếp trên Chrome OS và mọi trình duyệt.
            </p>
            <p className="text-[11px] text-slate-400 italic pt-0.5">
              © 2026 SoiBài Studio — Chia sẻ miễn phí vì cộng đồng giáo viên.
            </p>
          </div>

          {/* Thank you note */}
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1.5">
            <div className="text-xs font-bold text-emerald-300">Lời cảm ơn</div>
            <p className="text-xs text-emerald-100/90 leading-relaxed">
              Xin chân thành cảm ơn quý thầy/cô đã tin dùng, đóng góp ý kiến và chia sẻ công cụ này tới đồng nghiệp. Mọi sự đồng hành của thầy/cô đều là nguồn động viên quý giá để dự án ngày càng hoàn thiện hơn cho từng tiết dạy!
            </p>
          </div>

          {/* Voluntary MoMo Donate */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-pink-500/10 via-slate-800/70 to-amber-500/10 border border-pink-500/30 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-center">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-pink-300">
                <Heart className="w-4 h-4 fill-pink-400 text-pink-400" />
                <span>Ủng hộ duy trì &amp; phát triển dự án (Tự nguyện)</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                Nếu thầy/cô thấy công cụ hữu ích và muốn mời tác giả một ly cà phê tiếp thêm động lực phát triển thêm tính năng mới:
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <div className="px-3 py-1.5 rounded-lg bg-slate-950/90 border border-pink-500/40 flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-pink-300">Ví MoMo:</span>
                  <span className="font-mono text-sm font-extrabold text-white tracking-wider">
                    {MOMO_PHONE}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-500 hover:bg-pink-400 text-white text-xs font-bold transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Đã sao chép
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Sao chép số
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Quét mã QR bên cạnh bằng ứng dụng MoMo hoặc app ngân hàng (VietQR / Napas 247).
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-40 h-44 rounded-xl overflow-hidden bg-white p-1.5 shadow-lg border-2 border-pink-400/50">
                <img
                  src="./momo-qr.jpg"
                  alt="Mã QR ủng hộ MoMo 0348482359"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 flex justify-end bg-slate-900/95">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-100 cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
