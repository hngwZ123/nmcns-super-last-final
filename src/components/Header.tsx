import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  brandName: string;
  onOpenEditor: () => void;
}

const NAV_LINKS = [
  { href: '#san-pham', label: 'Sản phẩm' },
  { href: '#gioi-thieu', label: 'Giới thiệu' },
  { href: '#ky-nang', label: 'Kỹ năng' },
  { href: '#lien-he', label: 'Liên hệ' },
];

export function Header({ brandName, onOpenEditor }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#FAFAFA]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#111315] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded-sm"
        >
          {brandName}
        </a>

        <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-zinc-600 transition-colors duration-150 hover:text-[#111315] hover:underline underline-offset-4 decoration-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenEditor}
            className="hidden md:inline-flex items-center justify-center rounded-md bg-[#111315] px-4 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            Chỉnh sửa
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[#111315] transition-colors hover:bg-zinc-200/70 md:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Điều hướng di động"
          className="border-t border-zinc-200 bg-white px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center border-b border-zinc-100 text-sm font-medium text-zinc-800 transition-colors hover:text-[#1D4ED8]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenEditor();
              }}
              className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#111315] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
            >
              Chỉnh sửa hồ sơ
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
