import type { SkillGroup } from '../types/portfolio';
import { skillLevelScore } from '../utils/portfolio';

interface SkillsSectionProps {
  skills: SkillGroup[];
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  return (
    <section id="ky-nang" className="border-b border-zinc-200 bg-white py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#1D4ED8]">Tự đánh giá sau học phần</p>
          <h2 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-[#111315] md:text-4xl">
            Khung kỹ năng & công cụ số
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 md:text-[15px]">
            Mức độ tự đánh giá được phân loại định tính theo ba bậc rõ ràng: Thành thạo, Khá và Đang rèn luyện.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {skills.map((group, groupIdx) => (
            <div
              key={group.id}
              className="flex flex-col border-t border-zinc-900/80 pt-6"
            >
              <span className="font-mono-tabular text-xs font-medium text-zinc-400">
                0{groupIdx + 1}
              </span>
              <h3 className="font-display mt-2 text-lg font-semibold tracking-tight text-[#111315]">
                {group.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{group.subtitle}</p>

              <ul className="mt-7 space-y-6">
                {group.items.map((item) => {
                  const score = skillLevelScore(item.level);
                  const barTone =
                    item.level === 'Thành thạo'
                      ? 'bg-[#1D4ED8]'
                      : item.level === 'Khá'
                        ? 'bg-[#111315]'
                        : 'bg-zinc-400';
                  return (
                    <li key={item.name}>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-sm font-medium text-[#111315]">{item.name}</span>
                        <span className="text-xs font-medium text-zinc-500 whitespace-nowrap shrink-0">
                          {item.level}
                        </span>
                      </div>
                      <div
                        className="mt-2 h-1 w-full overflow-hidden rounded-full bg-zinc-200"
                        aria-hidden="true"
                      >
                        <div
                          className={`h-full rounded-full ${barTone}`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">{item.note}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
