import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { DISCIPLINE_AREAS, EVENT_INFO } from '../data/eventData';

interface AboutSectionProps {
  onSelectSession: (sessionId: string) => void;
}

export function AboutSection({ onSelectSession }: AboutSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(DISCIPLINE_AREAS[0].id);

  const activeArea =
    DISCIPLINE_AREAS.find((area) => area.id === selectedId) || DISCIPLINE_AREAS[0];

  return (
    <section id="about" className="py-16 lg:py-24 bg-white text-[#09090B] border-b border-zinc-200">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-zinc-200">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-wider uppercase text-zinc-500">
              01 · Department Overview
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#09090B] tracking-tight text-balance">
              Practical computing across four engineering tracks
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <a
              href={EVENT_INFO.universityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#09090B] hover:text-zinc-600 underline underline-offset-4 decoration-zinc-300 transition-colors"
            >
              lgu.edu.pk
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={`mailto:${EVENT_INFO.email}`}
              className="font-mono text-xs font-medium text-zinc-600 hover:text-[#09090B] transition-colors"
            >
              {EVENT_INFO.email}
            </a>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <p className="text-[15px] text-zinc-600 leading-relaxed max-w-[58ch]">
              The <strong className="font-semibold text-[#09090B]">{EVENT_INFO.department}</strong> at{' '}
              <abbr title="Lahore Garrison University" className="no-underline font-medium text-[#09090B]">
                LGU
              </abbr>{' '}
              teaches <em>practical</em> computing—programming, relational databases, computer networks, artificial intelligence, and web development. Select any track below to inspect its Open Day modules.
            </p>

            <div
              role="tablist"
              aria-label="Computer Science tracks"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5"
            >
              {DISCIPLINE_AREAS.map((area) => {
                const isSelected = area.id === activeArea.id;
                return (
                  <button
                    key={area.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedId(area.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] ${
                      isSelected
                        ? 'bg-[#09090B] text-white border-[#09090B]'
                        : 'bg-zinc-50 text-[#09090B] border-zinc-200 hover:border-zinc-300 hover:bg-zinc-100/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isSelected ? 'text-[#C8FF2E]' : 'text-zinc-500'
                        }`}
                      >
                        {area.number}
                      </span>
                      <span
                        className={`font-mono text-[11px] ${
                          isSelected ? 'text-zinc-400' : 'text-zinc-500'
                        }`}
                      >
                        {area.labRoom.split('·')[0].trim()}
                      </span>
                    </div>
                    <p className="mt-1.5 font-display text-base font-bold leading-snug">
                      {area.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tabpanel"
            aria-label={activeArea.title}
            className="lg:col-span-7 bg-zinc-50 border border-zinc-200 rounded-2xl p-7 sm:p-9 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-500">
                <span className="font-semibold text-[#09090B] tabular-nums">
                  TRACK {activeArea.number}
                </span>
                <span aria-hidden="true">/</span>
                <span>{activeArea.labRoom}</span>
              </div>

              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#09090B] tracking-tight">
                {activeArea.title}
              </h3>

              <p className="mt-3 text-base text-zinc-600 leading-relaxed max-w-[60ch]">
                {activeArea.summary}
              </p>

              <div className="mt-7 pt-6 border-t border-zinc-200">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Core Curriculum Focus
                </p>
                <ul className="mt-3 grid grid-cols-1 gap-2.5 text-sm text-zinc-700">
                  {activeArea.modules.map((mod) => (
                    <li key={mod} className="flex items-start gap-3">
                      <span className="font-mono text-xs text-zinc-400 mt-0.5" aria-hidden="true">
                        —
                      </span>
                      <span>{mod}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 p-5 rounded-xl bg-white border border-zinc-200">
                <p className="font-mono text-xs font-semibold text-[#09090B]">
                  Live Open Day Showcase
                </p>
                <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                  {activeArea.openDayDemo}
                </p>
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-zinc-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => onSelectSession(activeArea.linkedSessionId)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#09090B] bg-[#C8FF2E] hover:bg-[#D8FF66] rounded-lg transition-colors cursor-pointer"
              >
                Locate session in programme
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
