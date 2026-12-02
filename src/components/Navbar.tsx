import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { EVENT_INFO } from '../data/eventData';

export type ActiveView = 'showcase' | 'register';

interface NavbarProps {
  activeView: ActiveView;
  isSignedIn: boolean;
  onNavigateSection: (sectionId: string) => void;
  onOpenRegister: () => void;
}

const NAV_LINKS = [
  { id: 'about', label: 'Overview' },
  { id: 'speakers', label: 'Speakers' },
  { id: 'schedule', label: 'Programme' },
  { id: 'venue', label: 'Venue' },
];

export function Navbar({
  activeView,
  isSignedIn,
  onNavigateSection,
  onOpenRegister,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  const handlePrimaryAction = () => {
    setMobileOpen(false);
    if (activeView === 'register') {
      onNavigateSection('top');
    } else {
      onOpenRegister();
    }
  };

  const primaryLabel =
    activeView === 'register'
      ? 'Back to Event'
      : isSignedIn
      ? 'My Pass'
      : 'Register Pass';

  return (
    <header className="sticky top-0 z-40 bg-[#09090B]/88 backdrop-blur-md border-b border-white/10 no-print">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('top');
          }}
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8FF2E]"
        >
          {EVENT_INFO.shortBrand}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(link.id);
              }}
              className="text-sm font-medium text-zinc-400 hover:text-white hover:underline underline-offset-8 decoration-[#C8FF2E] decoration-2 transition-colors whitespace-nowrap shrink-0 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8FF2E]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-[#09090B] bg-[#C8FF2E] hover:bg-[#D8FF66] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8FF2E]"
          >
            {primaryLabel}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/15 text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8FF2E]"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#09090B] px-4 py-3 space-y-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(link.id);
              }}
              className="block px-3 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/10 hover:text-white rounded-lg"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="w-full py-2.5 px-4 text-sm font-semibold text-[#09090B] bg-[#C8FF2E] hover:bg-[#D8FF66] rounded-lg transition-colors cursor-pointer"
            >
              {primaryLabel}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
