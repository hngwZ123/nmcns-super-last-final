import { useEffect, useRef, useState } from 'react';
import { Camera, FileDown, FileText, Loader2, Printer } from 'lucide-react';
import { UI_TEXT, type Lang } from '../../i18n/translations';
import { MagneticButton } from './MagneticButton';

export type PrintEdition = 'capture' | 'full' | 'compact';

interface PrintEditionPopoverProps {
  lang: Lang;
  preparing?: boolean;
  onSelectEdition: (edition: PrintEdition) => void;
}

/**
 * PDF Export Selector Popover attached to "Tải PDF Portfolio".
 * Primary action captures the ENTIRE dark-obsidian website (zero effects, zero audio,
 * all 60 evidence screenshots + 12 tables + 311 items) directly into a downloadable .pdf.
 * Secondary actions offer A4 light-paper browser printing.
 */
export function PrintEditionPopover({
  lang,
  preparing = false,
  onSelectEdition,
}: PrintEditionPopoverProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const t = UI_TEXT[lang];

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (edition: PrintEdition) => {
    setOpen(false);
    onSelectEdition(edition);
  };

  const label = preparing
    ? lang === 'vi'
      ? 'Đang xuất PDF...'
      : 'Exporting PDF...'
    : t.controls.downloadPdf;

  return (
    <div ref={wrapRef} className="no-print relative">
      <MagneticButton strength={5}>
        <button
          type="button"
          disabled={preparing}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="menu"
          data-testid="pdf-export-trigger"
          title={label}
          aria-label={label}
          className="anamorphic-cta cover-btn-sweep inline-flex h-7 items-center gap-1 rounded-full border border-[#FDE68A]/45 bg-gradient-to-r from-[#991B1B] to-[#D97706] px-2 text-[10.5px] font-semibold text-[#FFF7ED] shadow-[0_0_14px_-4px_rgba(234,88,12,0.5)] transition-[transform,opacity,filter] hover:brightness-110 disabled:opacity-85 disabled:cursor-wait cursor-pointer whitespace-nowrap xl:h-8 xl:gap-1.5 xl:px-2.5 xl:text-[11px]"
        >
          {preparing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span className="hidden xl:inline 2xl:hidden">PDF</span>
          <span className="hidden 2xl:inline">{label}</span>
        </button>
      </MagneticButton>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-80 rounded-xl border border-[#F59E0B]/40 bg-[#120907]/98 p-2 text-left text-xs text-[#FFF7ED] shadow-2xl z-50"
        >
          <button
            type="button"
            role="menuitem"
            data-testid="print-edition-capture"
            onClick={() => choose('capture')}
            className="flex w-full items-start gap-2.5 rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/12 p-2.5 text-left transition-colors hover:bg-[#F59E0B]/22 cursor-pointer"
          >
            <Camera className="mt-0.5 h-4 w-4 shrink-0 text-[#FDE68A]" />
            <div>
              <p className="font-bold text-[#FDE68A]">
                {lang === 'vi'
                  ? 'Tải PDF toàn bộ web (Khuyên dùng)'
                  : 'Full Web Capture PDF (Recommended)'}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#FFF7ED]/78">
                {lang === 'vi'
                  ? 'Chụp trọn bộ như ảnh màn hình theo giao diện web: Bìa, Giới thiệu + Lộ trình + Heatmap, 7 Poster + Chòm sao, Tổng quan 7 tuần + nguyên mục Minh chứng đính kèm (đầy đủ chữ, 12 bảng & 60 ảnh nét nguyên cỡ), Kết luận + 3 lớp mực + Thư tri ân, Thư mục 7 PDF & Mystery Box.'
                  : 'Screenshot-style capture matching your live site: Cover, About + Roadmap + Heatmap, 7 Posters + Constellation, 7 Week Overviews + full Evidence Viewer sections (all text, 12 tables & 60 full-size screenshots), Conclusion + 3-Plate + Gratitude, 7-PDF Folder & Mystery Box.'}
              </p>
            </div>
          </button>

          <button
            type="button"
            role="menuitem"
            data-testid="print-edition-full"
            onClick={() => choose('full')}
            className="mt-1.5 flex w-full items-start gap-2.5 rounded-lg p-2.5 text-left transition-colors hover:bg-[#F59E0B]/15 cursor-pointer"
          >
            <Printer className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
            <div>
              <p className="font-semibold text-[#FFF7ED]">
                {lang === 'vi' ? 'Bản in A4 nền sáng (Đầy đủ)' : 'Light A4 Print Edition (Full)'}
              </p>
              <p className="mt-0.5 text-[11px] text-[#FFF7ED]/62">
                {lang === 'vi'
                  ? 'Tối ưu in giấy: Bìa + Giới thiệu + Đủ 7 tuần & minh chứng.'
                  : 'Paper-friendly print layout: Cover + About + Full 7 Weeks.'}
              </p>
            </div>
          </button>

          <button
            type="button"
            role="menuitem"
            data-testid="print-edition-compact"
            onClick={() => choose('compact')}
            className="mt-1 flex w-full items-start gap-2.5 rounded-lg p-2.5 text-left transition-colors hover:bg-[#F59E0B]/15 cursor-pointer"
          >
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#FFF7ED]/70" />
            <div>
              <p className="font-semibold text-[#FFF7ED]">
                {lang === 'vi' ? 'Bản tóm tắt A4 (Rút gọn)' : 'Compact A4 Summary'}
              </p>
              <p className="mt-0.5 text-[11px] text-[#FFF7ED]/62">
                {lang === 'vi'
                  ? 'Chỉ 4 trang: Bìa + 7 thẻ tuần + Kết luận & chữ ký.'
                  : '4 pages: Cover + 7 summary cards + Conclusion & signature.'}
              </p>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
