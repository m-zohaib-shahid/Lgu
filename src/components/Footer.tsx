import { ArrowUp } from 'lucide-react';
import { EVENT_INFO } from '../data/eventData';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenRegister: () => void;
}

export function Footer({ onNavigateSection, onOpenRegister }: FooterProps) {
  return (
    <footer className="bg-[#09090B] text-zinc-400 border-t border-white/10 py-10 no-print">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-white">
            &copy; 2026 {EVENT_INFO.department}, {EVENT_INFO.university}
          </p>
          <p className="text-xs text-zinc-400">
            Student Roll No:{' '}
            <span className="font-mono font-semibold text-[#C8FF2E] tabular-nums">
              {EVENT_INFO.studentAttribution.rollNo}
            </span>
            <span aria-hidden="true" className="mx-2 text-zinc-700">
              ·
            </span>
            <a
              href={`mailto:${EVENT_INFO.email}`}
              className="hover:text-white transition-colors"
            >
              {EVENT_INFO.email}
            </a>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-zinc-400">
          <button
            type="button"
            onClick={onOpenRegister}
            className="hover:text-[#C8FF2E] transition-colors cursor-pointer whitespace-nowrap"
          >
            Visitor Portal
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('schedule')}
            className="hover:text-[#C8FF2E] transition-colors cursor-pointer whitespace-nowrap"
          >
            Programme
          </button>
          <button
            type="button"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.06] border border-white/15 rounded-lg text-white hover:bg-white/[0.12] transition-colors cursor-pointer whitespace-nowrap"
          >
            Back to top
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
