import { ArrowUpRight, Plus, Search, X } from 'lucide-react';
import type { Assignment, AssignmentCategory } from '../types/portfolio';
import { CATEGORY_LABELS, CATEGORY_OPTIONS } from '../utils/portfolio';
import { ArtworkCanvas } from './ArtworkCanvas';

interface AssignmentsSectionProps {
  assignments: Assignment[];
  totalCount: number;
  selectedCategory: 'all' | AssignmentCategory;
  searchQuery: string;
  onCategoryChange: (category: 'all' | AssignmentCategory) => void;
  onSearchChange: (query: string) => void;
  onSelectAssignment: (assignment: Assignment) => void;
  onOpenAddModal: () => void;
}

export function AssignmentsSection({
  assignments,
  totalCount,
  selectedCategory,
  searchQuery,
  onCategoryChange,
  onSearchChange,
  onSelectAssignment,
  onOpenAddModal,
}: AssignmentsSectionProps) {
  const isBentoMode = selectedCategory === 'all' && !searchQuery.trim() && assignments.length >= 4;

  return (
    <section id="san-pham" className="border-b border-zinc-200 bg-white py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8]">Danh mục học tập</p>
            <h2 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-[#111315] md:text-4xl">
              Bài tập & sản phẩm tiêu biểu
            </h2>
            <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-zinc-600 md:text-[15px]">
              Chọn từng mục để xem mục tiêu, quy trình thực hiện, minh chứng đầu ra và phần tự đánh giá sau mỗi buổi thực hành.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="no-print inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-[#111315] transition-colors duration-150 hover:border-[#1D4ED8] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 md:self-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Thêm bài tập
          </button>
        </div>

        <div className="no-print mt-8 flex flex-col gap-4 border-b border-zinc-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Lọc bài tập theo chủ đề"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-zinc-100 p-1"
          >
            {CATEGORY_OPTIONS.map((option) => {
              const active = selectedCategory === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(option.id)}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                    active
                      ? 'bg-white text-[#111315] shadow-sm'
                      : 'text-zinc-600 hover:text-[#111315]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:max-w-[280px]">
            <label htmlFor="assignment-search" className="sr-only">
              Tìm kiếm bài tập hoặc công cụ
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              id="assignment-search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Tìm tên bài hoặc công cụ..."
              className="min-h-[42px] w-full rounded-md border border-zinc-200 bg-[#FAFAFA] pl-9 pr-9 text-sm text-[#111315] placeholder:text-zinc-400 transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <p className="mt-4 text-xs text-zinc-500">
          Hiển thị{' '}
          <span className="font-mono-tabular font-medium text-[#111315]">
            {assignments.length}
          </span>{' '}
          / <span className="font-mono-tabular">{totalCount}</span> sản phẩm học tập
        </p>

        {assignments.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-zinc-200 bg-[#FAFAFA] px-6 py-16 text-center">
            <h3 className="font-display text-lg font-semibold text-[#111315]">
              Không tìm thấy bài tập phù hợp
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
              Thử đổi danh mục lọc hoặc xóa từ khóa tìm kiếm để xem toàn bộ hồ sơ học tập.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('all');
                onSearchChange('');
              }}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#111315] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
            >
              Xem tất cả bài tập
            </button>
          </div>
        ) : (
          <div
            data-testid="assignments-grid"
            className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {assignments.map((item, idx) => {
              const isLead = isBentoMode && idx === 0;
              return (
                <article
                  key={item.id}
                  data-testid="assignment-card"
                  className={`group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-[#FAFAFA] transition-colors duration-200 hover:border-zinc-400 ${
                    isLead ? 'md:col-span-2 lg:col-span-2 lg:row-span-2' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectAssignment(item)}
                    className="flex h-full w-full flex-col text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1D4ED8]"
                  >
                    <div
                      className={`w-full overflow-hidden border-b border-zinc-200 bg-zinc-100 ${
                        isLead
                          ? 'aspect-[16/10] lg:flex-1 lg:min-h-[300px] lg:max-h-[540px]'
                          : 'aspect-[4/3]'
                      }`}
                    >
                      <ArtworkCanvas
                        variant={item.artworkVariant}
                        imageUrl={item.imageUrl}
                        imageAlt={item.imageAlt}
                        index={item.index}
                        title={item.title}
                      />
                    </div>

                    <div className={`flex flex-col justify-between p-5 ${isLead ? 'lg:p-7' : ''}`}>
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
                          <span className="font-mono-tabular font-medium text-[#1D4ED8]">
                            {item.index}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{CATEGORY_LABELS[item.category]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{item.weekLabel}</span>
                        </div>

                        <h3
                          className={`font-display mt-2.5 font-semibold leading-snug tracking-tight text-[#111315] transition-colors group-hover:text-[#1D4ED8] ${
                            isLead ? 'text-xl lg:text-2xl' : 'text-[17px]'
                          }`}
                        >
                          {item.title}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-600">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-4 border-t border-zinc-200/80 pt-3.5 text-xs text-zinc-500">
                        <span className="truncate">{item.tools.join(' · ')}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#111315] transition-colors group-hover:text-[#1D4ED8] whitespace-nowrap">
                          Chi tiết
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
