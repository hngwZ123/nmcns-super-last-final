import { useEffect, useState } from 'react';
import { Mail, Send, X } from 'lucide-react';
import { CONTACT_EMAIL, type Lang } from '../../i18n/translations';

interface FeedbackComposerDrawerProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onSent?: () => void;
}

const PRESETS = {
  vi: ['Góp ý Portfolio', 'Trao đổi bài tập', 'Liên hệ học tập'],
  en: ['Portfolio Feedback', 'Assignment Discussion', 'Study Inquiry'],
};

/**
 * Slide-over mailto: composer drawer (#33) with zero backend requirement.
 */
export function FeedbackComposerDrawer({
  open,
  lang,
  onClose,
  onSent,
}: FeedbackComposerDrawerProps) {
  const presets = PRESETS[lang];
  const [subject, setSubject] = useState(presets[0]);
  const [body, setBody] = useState('');

  useEffect(() => {
    setSubject(PRESETS[lang][0]);
  }, [lang]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `[Portfolio ULIS] ${subject}`,
  )}&body=${encodeURIComponent(body)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'vi' ? 'Gửi lời nhắn' : 'Send a message'}
      onClick={onClose}
      className="no-print fixed inset-0 z-[155] flex justify-end bg-[#070403]/72 backdrop-blur-[2px]"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-[#F59E0B]/30 bg-[#120907] p-6 text-[#FFF7ED] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#F59E0B]/20 pb-3.5">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono-tabular text-[10px] uppercase tracking-[0.2em] text-[#FBBF24]">
              <Mail className="h-3.5 w-3.5" />
              {CONTACT_EMAIL}
            </p>
            <h2 className="mt-1 font-serif-accent text-2xl font-bold">
              {lang === 'vi' ? 'Gửi lời nhắn' : 'Send a Note'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close composer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F59E0B]/30 hover:bg-[#F59E0B] hover:text-[#070403] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <p className="mb-2 font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#FDE68A]/75">
              {lang === 'vi' ? 'Chủ đề gợi ý' : 'Subject preset'}
            </p>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSubject(preset)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    subject === preset
                      ? 'border-[#F59E0B] bg-[#F59E0B] text-[#070403] font-semibold'
                      : 'border-[#F59E0B]/25 text-[#FFF7ED]/75 hover:border-[#F59E0B]/60'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="feedback-message-input"
              className="mb-1.5 block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#FDE68A]/75"
            >
              {lang === 'vi' ? 'Nội dung tin nhắn' : 'Message'}
            </label>
            <textarea
              id="feedback-message-input"
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                lang === 'vi'
                  ? 'Nhập góp ý hoặc câu hỏi cho Tuấn Hưng...'
                  : 'Write feedback or questions for Tuan Hung...'
              }
              className="w-full rounded-xl border border-[#F59E0B]/28 bg-[#0A0504] p-3 text-sm leading-relaxed text-[#FFF7ED] placeholder:text-[#FFF7ED]/35 focus:border-[#F59E0B] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-auto pt-5">
          <a
            href={mailtoHref}
            onClick={() => {
              onSent?.();
              onClose();
            }}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-[#FDE68A]/50 bg-gradient-to-r from-[#991B1B] via-[#C2410C] to-[#D97706] px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF7ED] hover:brightness-110"
          >
            <Send className="h-3.5 w-3.5" />
            {lang === 'vi' ? 'Mở ứng dụng Email' : 'Open Mail Draft'}
          </a>
        </div>
      </aside>
    </div>
  );
}
