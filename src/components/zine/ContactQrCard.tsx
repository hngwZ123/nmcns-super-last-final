import { useRef, useState } from 'react';
import { Check, Copy, Download, Mail, MessageSquare, QrCode, UserPlus } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { CONTACT_EMAIL, PORTFOLIO_URL, UI_TEXT, type Lang } from '../../i18n/translations';
import { downloadContactVcard } from '../../utils/formatters';
import { copyTextSafely } from '../../utils/search';
import type { ToastOptions } from '../common/ToastProvider';

interface ContactQrCardProps {
  lang: Lang;
  accentHex: string;
  onOpenFeedback?: () => void;
  onNotify?: (message: string, options?: ToastOptions) => void;
}

export function ContactQrCard({ lang, accentHex, onOpenFeedback, onNotify }: ContactQrCardProps) {
  const [emailCopied, setEmailCopied] = useState(false);
  const qrWrapRef = useRef<HTMLDivElement | null>(null);
  const t = UI_TEXT[lang].conclusion;

  const handleCopyEmail = async () => {
    const ok = await copyTextSafely(CONTACT_EMAIL);
    if (ok) {
      setEmailCopied(true);
      onNotify?.(t.emailCopied, { kind: 'copy' });
      window.setTimeout(() => setEmailCopied(false), 2000);
    }
  };

  const handleDownloadVcard = () => {
    downloadContactVcard();
    onNotify?.(
      lang === 'vi'
        ? 'Đã tải danh bạ Nguyễn Tuấn Hưng (.vcf)'
        : 'Downloaded contact card (.vcf)',
    );
  };

  const handleDownloadQr = () => {
    const svgEl = qrWrapRef.current?.querySelector('svg');
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgData = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const size = 512;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFF7ED';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, 36, 36, size - 72, size - 72);
        const pngUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = pngUrl;
        link.download = '26042489_NguyenTuanHung_Portfolio_QR.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="obsidian-glass grid grid-cols-1 items-center gap-6 rounded-2xl p-6 md:grid-cols-12 sm:p-7">
      <div className="md:col-span-8">
        <p className="inline-flex items-center gap-2 font-mono-tabular text-[10px] font-medium uppercase tracking-[0.22em] text-[#B45309] dark:text-[#FBBF24]">
          <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
          {t.contactKicker}
        </p>
        <h3 className="mt-2 font-serif-accent text-2xl font-bold text-[#1C100D] dark:text-[#FFF7ED]">
          {t.contactTitle}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#1C100D]/72 dark:text-[#FFF7ED]/70">
          {t.qrHint}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopyEmail}
            title={t.copyEmail}
            className="inline-flex items-center gap-2 rounded-lg border border-[#B45309]/25 bg-[#FFFAF4] px-3.5 py-2 font-mono-tabular text-xs text-[#1C100D] transition-colors hover:border-[#F59E0B] hover:text-[#B45309] dark:border-[#F59E0B]/25 dark:bg-[#0D0706] dark:text-[#FFF7ED] dark:hover:border-[#F59E0B] dark:hover:text-[#FDE68A] cursor-pointer"
          >
            <Mail className="h-3.5 w-3.5 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" />
            <span>{CONTACT_EMAIL}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="no-print inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#FDE68A]/50 bg-gradient-to-r from-[#991B1B] to-[#D97706] px-4 text-xs font-semibold text-[#FFF7ED] hover:brightness-110 cursor-pointer"
          >
            {emailCopied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {emailCopied ? t.emailCopied : t.copyEmail}
          </button>

          <button
            type="button"
            onClick={handleDownloadVcard}
            className="no-print inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#B45309]/35 bg-transparent px-4 text-xs font-semibold text-[#1C100D] hover:border-[#F59E0B] hover:text-[#B45309] dark:border-[#F59E0B]/35 dark:text-[#FDE68A] dark:hover:bg-[#F59E0B]/15 cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === 'vi' ? 'Lưu danh bạ (.vcf)' : 'Save Contact (.vcf)'}
          </button>

          {onOpenFeedback && (
            <button
              type="button"
              onClick={onOpenFeedback}
              className="no-print inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#B45309]/35 bg-transparent px-4 text-xs font-semibold text-[#1C100D] hover:border-[#F59E0B] hover:text-[#B45309] dark:border-[#F59E0B]/35 dark:text-[#FDE68A] dark:hover:bg-[#F59E0B]/15 cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'vi' ? 'Gửi lời nhắn' : 'Send Message'}
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadQr}
            className="no-print inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#B45309]/35 bg-transparent px-4 text-xs font-semibold text-[#1C100D] hover:border-[#F59E0B] hover:text-[#B45309] dark:border-[#F59E0B]/35 dark:text-[#FDE68A] dark:hover:bg-[#F59E0B]/15 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {t.downloadQr}
          </button>
        </div>

        <p className="mt-3 font-mono-tabular text-[11px] text-[#1C100D]/55 dark:text-[#FFF7ED]/50 break-all">
          {PORTFOLIO_URL}
        </p>
      </div>

      <div className="flex flex-col items-center justify-center md:col-span-4 md:items-end">
        <div
          ref={qrWrapRef}
          className="rounded-xl border border-[#F59E0B]/40 bg-[#FFF7ED] p-3.5 shadow-[0_0_24px_-6px_rgba(245,158,11,0.35)]"
        >
          <QRCodeSVG
            value={PORTFOLIO_URL}
            size={132}
            bgColor="#FFF7ED"
            fgColor="#1C100D"
            level="M"
            includeMargin={false}
          />
        </div>
        <span
          className="mt-2 font-mono-tabular text-[10px] font-medium uppercase tracking-[0.18em]"
          style={{ color: accentHex }}
        >
          ULIS · VNU
        </span>
      </div>
    </div>
  );
}
