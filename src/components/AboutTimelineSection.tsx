import type { StudentProfile, TimelineMilestone } from '../types/portfolio';

interface AboutTimelineSectionProps {
  profile: StudentProfile;
  timeline: TimelineMilestone[];
}

export function AboutTimelineSection({ profile, timeline }: AboutTimelineSectionProps) {
  return (
    <section id="gioi-thieu" className="border-b border-zinc-200 bg-[#FAFAFA] py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#1D4ED8]">Thông tin sinh viên</p>
            <h2 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-[#111315] md:text-4xl">
              Giới thiệu & mục tiêu học phần
            </h2>

            <dl className="mt-8 divide-y divide-zinc-200 border-t border-b border-zinc-200 text-sm">
              <div className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-zinc-500 shrink-0">Họ và tên</dt>
                <dd className="text-right font-medium text-[#111315]">{profile.fullName}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-zinc-500 shrink-0">Mã số sinh viên</dt>
                <dd className="font-mono-tabular text-right font-medium text-[#111315]">
                  {profile.studentId}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-zinc-500 shrink-0">Đơn vị đào tạo</dt>
                <dd className="text-right font-medium text-[#111315]">{profile.school}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-zinc-500 shrink-0">Khoa / Lớp</dt>
                <dd className="text-right font-medium text-[#111315]">
                  {profile.faculty} · {profile.cohort}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-zinc-500 shrink-0">Học phần</dt>
                <dd className="text-right font-medium text-[#111315]">{profile.courseName}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-zinc-500 shrink-0">Địa điểm</dt>
                <dd className="text-right font-medium text-[#111315]">{profile.location}</dd>
              </div>
            </dl>

            <div className="mt-8">
              <h3 className="font-display text-base font-semibold text-[#111315]">
                Định hướng cá nhân
              </h3>
              <p className="mt-2.5 text-sm leading-[1.7] text-zinc-600">{profile.goal}</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-zinc-500">Tiến trình 15 tuần</p>
            <h3 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#111315]">
              Hành trình hoàn thiện năng lực số
            </h3>

            <ol className="mt-8 divide-y divide-zinc-200 border-t border-b border-zinc-200">
              {timeline.map((milestone, idx) => (
                <li
                  key={`${milestone.week}-${idx}`}
                  className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                >
                  <div className="sm:col-span-3">
                    <span className="font-mono-tabular text-xs font-medium text-[#1D4ED8]">
                      {milestone.week}
                    </span>
                  </div>
                  <div className="sm:col-span-9">
                    <h4 className="font-display text-base font-semibold text-[#111315]">
                      {milestone.title}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                      {milestone.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
