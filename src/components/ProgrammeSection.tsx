import { useState } from 'react';
import { Bookmark, Check, LayoutList, Table as TableIcon } from 'lucide-react';
import { BlockFilter, EVENT_INFO, SCHEDULE_ITEMS } from '../data/eventData';
import { ResilientImage } from './ResilientImage';

interface ProgrammeSectionProps {
  highlightedSessionId: string | null;
  savedSessionIds: string[];
  onToggleSaveSession: (sessionId: string) => void;
  onProceedToRegister: () => void;
}

const BLOCK_FILTERS: BlockFilter[] = ['All', 'Morning', 'Afternoon'];

export function ProgrammeSection({
  highlightedSessionId,
  savedSessionIds,
  onToggleSaveSession,
  onProceedToRegister,
}: ProgrammeSectionProps) {
  const [blockFilter, setBlockFilter] = useState<BlockFilter>('All');
  const [viewMode, setViewMode] = useState<'timeline' | 'table'>('timeline');

  const visibleItems =
    blockFilter === 'All'
      ? SCHEDULE_ITEMS
      : SCHEDULE_ITEMS.filter((item) => item.block === blockFilter);

  const savedItems = SCHEDULE_ITEMS.filter((item) =>
    savedSessionIds.includes(item.id)
  );

  return (
    <section
      id="schedule"
      className="py-16 lg:py-24 bg-zinc-50 text-[#09090B] border-b border-zinc-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-10 border-b border-zinc-200">
          <div>
            <p className="font-mono text-xs font-semibold tracking-wider uppercase text-zinc-500">
              03 · Programme · {EVENT_INFO.dateLabel}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#09090B] tracking-tight text-balance">
              Full-day agenda & sessions
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter programme by block"
              className="inline-flex items-center gap-1 p-1 bg-zinc-200/80 rounded-lg"
            >
              {BLOCK_FILTERS.map((block) => {
                const active = blockFilter === block;
                return (
                  <button
                    key={block}
                    type="button"
                    onClick={() => setBlockFilter(block)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#09090B] ${
                      active
                        ? 'bg-[#09090B] text-white'
                        : 'text-zinc-600 hover:text-[#09090B]'
                    }`}
                  >
                    {block === 'All' ? 'All Blocks' : `${block} Block`}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Schedule layout view"
              className="inline-flex items-center gap-1 p-1 bg-zinc-200/80 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setViewMode('timeline')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'timeline'
                    ? 'bg-white text-[#09090B] shadow-xs'
                    : 'text-zinc-600 hover:text-[#09090B]'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
                Timeline
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-[#09090B] shadow-xs'
                    : 'text-zinc-600 hover:text-[#09090B]'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" aria-hidden="true" />
                Table
              </button>
            </div>
          </div>
        </div>

        {viewMode === 'timeline' ? (
          <div className="mt-8 space-y-3">
            {visibleItems.map((item) => {
              const isHighlighted = highlightedSessionId === item.id;
              const isSaved = savedSessionIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  id={`row-${item.id}`}
                  className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
                    isHighlighted
                      ? 'bg-[#C8FF2E]/20 border-[#09090B]'
                      : item.isBreak
                      ? 'bg-zinc-100 border-zinc-200'
                      : 'bg-white border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-3 flex md:flex-col justify-between md:justify-start gap-1">
                      <p className="font-mono text-sm font-semibold text-[#09090B] tabular-nums">
                        {item.time} – {item.endTime}
                      </p>
                      <p className="font-mono text-xs text-zinc-500">
                        {item.block}
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span className="tabular-nums">{item.durationLabel}</span>
                      </p>
                    </div>

                    <div className="md:col-span-6">
                      <h3 className="font-display text-lg font-bold text-[#09090B]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-zinc-600 leading-relaxed">
                        {item.description}
                      </p>

                      {item.speakerName && (
                        <div className="mt-3 flex items-center gap-2.5">
                          {item.speakerImage && (
                            <ResilientImage
                              src={item.speakerImage}
                              alt={item.speakerName}
                              fallbackLabel={item.speakerName}
                              className="w-7 h-7 rounded-md object-cover object-top border border-zinc-200"
                            />
                          )}
                          <span className="text-xs font-semibold text-[#09090B]">
                            {item.speakerName}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-3 flex items-center md:justify-end justify-between gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-zinc-100">
                      <div className="md:text-right">
                        <p className="font-mono text-xs font-semibold text-[#09090B]">
                          {item.room}
                        </p>
                        <p className="text-[11px] text-zinc-500">{item.floor}</p>
                      </div>

                      {!item.isBreak ? (
                        <button
                          type="button"
                          onClick={() => onToggleSaveSession(item.id)}
                          aria-pressed={isSaved}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isSaved
                              ? 'bg-[#09090B] text-[#C8FF2E] border-[#09090B]'
                              : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-300'
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Saved
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                              Save
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="font-mono text-xs text-zinc-400">
                          All guests
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 bg-white border border-zinc-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left border-collapse">
                <caption className="sr-only">
                  Open Day schedule, {EVENT_INFO.dateLabel}
                </caption>
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 font-mono text-xs font-semibold text-zinc-600">
                    <th scope="col" className="py-3.5 px-5 w-36">
                      Time
                    </th>
                    <th scope="col" className="py-3.5 px-4 w-28">
                      Block
                    </th>
                    <th scope="col" className="py-3.5 px-4">
                      Session & Details
                    </th>
                    <th scope="col" className="py-3.5 px-4 w-36">
                      Room
                    </th>
                    <th scope="col" className="py-3.5 px-5 w-36 text-right">
                      Itinerary
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-sm">
                  {visibleItems.map((item) => {
                    const isHighlighted = highlightedSessionId === item.id;
                    const isSaved = savedSessionIds.includes(item.id);
                    return (
                      <tr
                        key={item.id}
                        id={`row-${item.id}`}
                        className={`transition-colors ${
                          isHighlighted
                            ? 'bg-[#C8FF2E]/20'
                            : item.isBreak
                            ? 'bg-zinc-50'
                            : 'hover:bg-zinc-50'
                        }`}
                      >
                        <th
                          scope="row"
                          className="py-4 px-5 font-mono text-xs font-semibold text-[#09090B] tabular-nums whitespace-nowrap align-top"
                        >
                          {item.time} – {item.endTime}
                        </th>
                        <td className="py-4 px-4 font-mono text-xs text-zinc-500 align-top whitespace-nowrap">
                          {item.block}
                        </td>
                        <td className="py-4 px-4 align-top">
                          <p className="font-semibold text-[#09090B]">{item.title}</p>
                          <p className="mt-1 text-xs text-zinc-600 leading-relaxed max-w-[54ch]">
                            {item.description}
                          </p>
                          {item.speakerName && (
                            <p className="mt-1.5 text-xs font-semibold text-[#09090B]">
                              Speaker: {item.speakerName}
                            </p>
                          )}
                        </td>
                        <td className="py-4 px-4 font-mono text-xs font-medium text-zinc-700 align-top whitespace-nowrap">
                          {item.room}
                        </td>
                        <td className="py-4 px-5 text-right align-top">
                          {!item.isBreak ? (
                            <button
                              type="button"
                              onClick={() => onToggleSaveSession(item.id)}
                              aria-pressed={isSaved}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                isSaved
                                  ? 'bg-[#09090B] text-[#C8FF2E] border-[#09090B]'
                                  : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                              }`}
                            >
                              {isSaved ? (
                                <>
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  Saved
                                </>
                              ) : (
                                <>
                                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                                  Save
                                </>
                              )}
                            </button>
                          ) : (
                            <span className="font-mono text-xs text-zinc-400">
                              All guests
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t border-zinc-200 bg-zinc-50 font-mono text-xs font-semibold text-zinc-700">
                    <th scope="row" className="py-3.5 px-5">
                      Total
                    </th>
                    <td className="py-3.5 px-4 tabular-nums">2 blocks</td>
                    <td className="py-3.5 px-4 tabular-nums">
                      5 technical sessions · 1 midday break
                    </td>
                    <td className="py-3.5 px-4">CS Block</td>
                    <td className="py-3.5 px-5 text-right tabular-nums">
                      {savedItems.length} saved
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}

        <div className="mt-7 bg-[#09090B] text-white rounded-2xl px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/10">
          <div className="space-y-1">
            <p className="font-mono text-xs text-[#C8FF2E] tabular-nums">
              MY ITINERARY · {savedItems.length} OF 5 SESSIONS SAVED
            </p>
            <p className="text-sm text-zinc-300">
              {savedItems.length > 0
                ? savedItems.map((s) => `${s.time} ${s.title}`).join(' · ')
                : 'Bookmark any session above to carry your Morning or Afternoon preference into your visitor pass.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onProceedToRegister}
            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-[#09090B] bg-[#C8FF2E] hover:bg-[#D8FF66] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            {savedItems.length > 0 ? 'Continue with Itinerary' : 'Register Visitor Pass'}
          </button>
        </div>
      </div>
    </section>
  );
}
