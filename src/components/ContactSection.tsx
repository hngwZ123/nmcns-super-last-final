import { useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import type { FeedbackEntry, StudentProfile } from '../types/portfolio';
import { isSafeHttpUrl, validateFeedbackDraft } from '../utils/portfolio';

interface ContactSectionProps {
  profile: StudentProfile;
  feedbacks: FeedbackEntry[];
  onAddFeedback: (entry: FeedbackEntry) => void;
  onResetAll: () => void;
}

export function ContactSection({
  profile,
  feedbacks,
  onAddFeedback,
  onResetAll,
}: ContactSectionProps) {
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [role, setRole] = useState('Giảng viên');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateFeedbackDraft({ authorName, authorEmail, role, message });
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      setSubmittedNotice(false);
      return;
    }

    const now = new Date();
    const formattedDate = `${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
    onAddFeedback({
      id: `fb-${Date.now()}`,
      authorName: authorName.trim(),
      authorEmail: authorEmail.trim(),
      role: role.trim() || 'Người xem',
      message: message.trim(),
      createdAt: formattedDate,
    });

    setAuthorName('');
    setAuthorEmail('');
    setRole('Giảng viên');
    setMessage('');
    setErrors({});
    setSubmittedNotice(true);
  };

  const safeGithub = profile.githubUrl.trim() && isSafeHttpUrl(profile.githubUrl);

  return (
    <section id="lien-he" className="bg-[#FAFAFA] py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#1D4ED8]">Trao đổi & góp ý</p>
            <h2 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-[#111315] md:text-4xl">
              Liên hệ học thuật
            </h2>
            <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-zinc-600 md:text-[15px]">
              Rất mong nhận được nhận xét từ giảng viên và các bạn cùng lớp để hoàn thiện thêm các bài tập trong học phần.
            </p>

            <div className="mt-8 space-y-4 border-t border-zinc-200 pt-6 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-zinc-500">Email</span>
                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-mono-tabular text-xs font-medium text-[#111315] hover:text-[#1D4ED8] hover:underline md:text-sm"
                  >
                    {profile.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Sao chép địa chỉ email"
                    className="no-print inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-[#111315] cursor-pointer"
                  >
                    {copiedEmail ? (
                      <Check className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {safeGithub && (
                <div className="flex items-center justify-between gap-4 border-t border-zinc-200/70 pt-4">
                  <span className="text-zinc-500">GitHub</span>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111315] hover:text-[#1D4ED8] hover:underline"
                  >
                    <span className="truncate max-w-[220px]">
                      {profile.githubUrl.replace(/^https?:\/\//, '')}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 border-t border-zinc-200/70 pt-4">
                <span className="text-zinc-500">Trường</span>
                <span className="text-right font-medium text-[#111315]">{profile.school}</span>
              </div>
            </div>

            {feedbacks.length > 0 && (
              <div className="mt-10 border-t border-zinc-200 pt-6">
                <h3 className="font-display text-sm font-semibold text-[#111315]">
                  Nhận xét đã ghi nhận ({feedbacks.length})
                </h3>
                <ul className="mt-4 divide-y divide-zinc-200/80">
                  {feedbacks.map((fb) => (
                    <li key={fb.id} className="py-4 first:pt-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-500">
                        <span className="font-medium text-[#111315]">{fb.authorName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{fb.role}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{fb.createdAt}</span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{fb.message}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="no-print lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-zinc-200 bg-white p-6 md:p-8"
            >
              <h3 className="font-display text-xl font-semibold text-[#111315]">
                Gửi nhận xét về portfolio
              </h3>
              <p className="mt-1.5 text-xs text-zinc-500">
                Lời góp ý được lưu cục bộ trên trình duyệt này để tiện theo dõi và chỉnh sửa bài nộp.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fb-name"
                    className="block text-xs font-medium text-zinc-700"
                  >
                    Họ và tên
                  </label>
                  <input
                    id="fb-name"
                    type="text"
                    value={authorName}
                    onChange={(event) => setAuthorName(event.target.value)}
                    placeholder="Ví dụ: Nguyễn Minh Quân"
                    aria-invalid={Boolean(errors.authorName)}
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3.5 text-sm text-[#111315] placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                  />
                  {errors.authorName && (
                    <p className="mt-1 text-xs text-rose-700">{errors.authorName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="fb-email"
                    className="block text-xs font-medium text-zinc-700"
                  >
                    Email
                  </label>
                  <input
                    id="fb-email"
                    type="email"
                    value={authorEmail}
                    onChange={(event) => setAuthorEmail(event.target.value)}
                    placeholder="ten@vnu.edu.vn"
                    aria-invalid={Boolean(errors.authorEmail)}
                    className="mt-1.5 min-h-[44px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3.5 text-sm text-[#111315] placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                  />
                  {errors.authorEmail && (
                    <p className="mt-1 text-xs text-rose-700">{errors.authorEmail}</p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="fb-role" className="block text-xs font-medium text-zinc-700">
                  Vai trò
                </label>
                <select
                  id="fb-role"
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3.5 text-sm text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                >
                  <option value="Giảng viên">Giảng viên</option>
                  <option value="Trợ giảng">Trợ giảng</option>
                  <option value="Bạn cùng lớp">Bạn cùng lớp</option>
                  <option value="Người xem khác">Người xem khác</option>
                </select>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="fb-message"
                  className="block text-xs font-medium text-zinc-700"
                >
                  Nội dung nhận xét
                </label>
                <textarea
                  id="fb-message"
                  rows={4}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Góp ý về nội dung bài tập, cách trình bày hoặc điểm cần cải thiện..."
                  aria-invalid={Boolean(errors.message)}
                  className="mt-1.5 w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3.5 py-2.5 text-sm leading-relaxed text-[#111315] placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-rose-700">{errors.message}</p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#111315] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1D4ED8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                >
                  Gửi nhận xét
                </button>

                {submittedNotice && (
                  <p role="status" className="text-xs font-medium text-[#1D4ED8]">
                    Đã lưu nhận xét vào hồ sơ.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>

        <footer className="mt-20 flex flex-col gap-4 border-t border-zinc-200 pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 {profile.fullName} · {profile.courseName} ({profile.courseCode})
          </p>
          <div className="no-print flex items-center gap-5">
            <a href="#top" className="hover:text-[#111315] hover:underline">
              Lên đầu trang
            </a>
            <button
              type="button"
              onClick={onResetAll}
              className="hover:text-[#111315] hover:underline cursor-pointer"
            >
              Khôi phục dữ liệu mẫu
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
