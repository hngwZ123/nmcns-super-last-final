import { ArrowDownRight, Printer } from 'lucide-react';
import type { StudentProfile } from '../types/portfolio';
import { formatPadNumber } from '../utils/portfolio';

interface HeroSectionProps {
  profile: StudentProfile;
  assignmentCount: number;
  skillGroupCount: number;
  masteredCount: number;
  totalSkills: number;
  onPrint: () => void;
}

const MARQUEE_ITEMS = [
  'Tìm kiếm & đánh giá thông tin',
  'Bảng tính & trực quan hóa dữ liệu',
  'Thiết kế đa phương tiện',
  'Trí tuệ nhân tạo có trách nhiệm',
  'An toàn & đạo đức không gian mạng',
  'Soạn thảo học thuật chuẩn APA',
];

export function HeroSection({
  profile,
  assignmentCount,
  skillGroupCount,
  masteredCount,
  totalSkills,
  onPrint,
}: HeroSectionProps) {
  return (
    <section id="top" className="border-b border-zinc-200 bg-[#FAFAFA]">
      <div className="mx-auto max-w-[1200px] px-6 pt-12 pb-14 md:pt-16 md:pb-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-7">
            <div>
              <div className="flex flex-col gap-0.5 text-xs font-medium text-zinc-500 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2.5">
                <span className="text-[#1D4ED8]">{profile.courseName}</span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span>{profile.school}</span>
              </div>

              <h1 className="font-display mt-5 max-w-2xl text-balance text-[clamp(2.25rem,4.4vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#111315]">
                {profile.headline}
              </h1>

              <p className="mt-5 max-w-[56ch] text-base leading-[1.7] text-zinc-600">
                {profile.bio}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#san-pham"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1E40AF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
              >
                Xem sản phẩm
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onPrint}
                className="no-print inline-flex min-h-[44px] items-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-[#111315] transition-colors duration-150 hover:border-zinc-400 hover:bg-zinc-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
              >
                <Printer className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                In / Xuất PDF
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 lg:aspect-[5/4] lg:max-h-[380px]">
              <img
                src={profile.avatarUrl}
                alt={`Chân dung sinh viên ${profile.fullName}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-zinc-200 pt-8 md:grid-cols-4">
          <div className="flex flex-col justify-between">
            <p className="font-mono-tabular text-2xl font-medium leading-9 tracking-tight text-[#111315] md:text-[28px]">
              {formatPadNumber(assignmentCount)}
            </p>
            <p className="mt-1 text-xs text-zinc-500">Bài tập & sản phẩm số</p>
          </div>
          <div className="flex flex-col justify-between">
            <p className="font-mono-tabular text-2xl font-medium leading-9 tracking-tight text-[#111315] md:text-[28px]">
              {formatPadNumber(masteredCount)}/{formatPadNumber(totalSkills)}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Kỹ năng mức thành thạo ({skillGroupCount} nhóm)
            </p>
          </div>
          <div className="flex flex-col justify-between">
            <p className="font-mono-tabular text-2xl font-medium leading-9 tracking-tight text-[#111315] md:text-[28px]">
              {profile.studentId}
            </p>
            <p className="mt-1 text-xs text-zinc-500">Mã số sinh viên</p>
          </div>
          <div className="flex flex-col justify-between">
            <p className="font-display text-2xl font-semibold leading-9 tracking-tight text-[#111315] md:text-[28px]">
              {profile.cohort}
            </p>
            <p className="mt-1 text-xs text-zinc-500">{profile.semester}</p>
          </div>
        </div>
      </div>

      <div
        className="overflow-hidden border-t border-zinc-200 bg-white py-3.5"
        aria-hidden="true"
      >
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="mx-6 inline-flex items-center gap-6 text-xs font-medium text-zinc-500 whitespace-nowrap"
            >
              <span>{item}</span>
              <span className="text-zinc-300">·</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
