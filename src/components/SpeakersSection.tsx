import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Bookmark, Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Speaker, SPEAKERS, TrackCategory } from '../data/eventData';
import { ResilientImage } from './ResilientImage';

interface SpeakersSectionProps {
  savedSessionIds: string[];
  onToggleSaveSession: (sessionId: string) => void;
  onSelectSession: (sessionId: string) => void;
}

const TRACK_FILTERS: Array<'All' | TrackCategory> = ['All', 'AI', 'Web', 'Security'];

export function SpeakersSection({
  savedSessionIds,
  onToggleSaveSession,
  onSelectSession,
}: SpeakersSectionProps) {
  const [selectedTrack, setSelectedTrack] = useState<'All' | TrackCategory>('All');
  const [activeSpeaker, setActiveSpeaker] = useState<Speaker | null>(null);

  const visibleSpeakers =
    selectedTrack === 'All'
      ? SPEAKERS
      : SPEAKERS.filter((speaker) => speaker.track === selectedTrack);

  return (
    <section
      id="speakers"
      className="py-16 lg:py-24 bg-[#09090B] text-white border-b border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-10 border-b border-white/10">
          <div>
            <p className="font-mono text-xs font-semibold tracking-wider uppercase text-[#C8FF2E]">
              02 · Keynote & Lab Speakers
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-white tracking-tight text-balance">
              Faculty leads & instructors
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter speakers by track"
            className="inline-flex items-center gap-1 p-1 bg-white/[0.06] border border-white/10 rounded-lg self-start sm:self-auto"
          >
            {TRACK_FILTERS.map((track) => {
              const active = selectedTrack === track;
              return (
                <button
                  key={track}
                  type="button"
                  onClick={() => setSelectedTrack(track)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C8FF2E] ${
                    active
                      ? 'bg-[#C8FF2E] text-[#09090B]'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {track === 'All' ? 'All Tracks' : track}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {visibleSpeakers.map((speaker) => {
            const isSaved = savedSessionIds.includes(speaker.sessionId);
            return (
              <article
                key={speaker.id}
                className="group bg-white/[0.03] border border-white/10 hover:border-white/25 rounded-2xl overflow-hidden flex flex-col transition-colors"
              >
                <div className="relative aspect-[4/3] bg-zinc-900 overflow-hidden border-b border-white/10">
                  <ResilientImage
                    src={speaker.image}
                    alt={speaker.imageAlt}
                    fallbackLabel={speaker.name}
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#09090B]/70 via-transparent to-transparent pointer-events-none"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center flex-wrap gap-2 font-mono text-xs text-zinc-400">
                    <span className="font-semibold text-[#C8FF2E]">{speaker.track}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{speaker.sessionTime}</span>
                    <span aria-hidden="true">·</span>
                    <span>{speaker.room}</span>
                    {speaker.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-white font-semibold">Keynote</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-2.5 font-display text-2xl font-bold text-white">
                    {speaker.name}
                  </h3>
                  <p className="text-sm font-medium text-zinc-400">{speaker.role}</p>

                  <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                    {speaker.bio}
                  </p>

                  <div className="mt-5 pt-4 border-t border-white/10">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                      Session Topics
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-zinc-300">
                      {speaker.topics.map((topic) => (
                        <li key={topic} className="flex items-start gap-2">
                          <span className="text-zinc-600 select-none" aria-hidden="true">
                            —
                          </span>
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-auto pt-6 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveSpeaker(speaker)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-[#C8FF2E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Session brief
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSaveSession(speaker.sessionId)}
                      aria-pressed={isSaved}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSaved
                          ? 'bg-[#C8FF2E] text-[#09090B] border-[#C8FF2E]'
                          : 'bg-white/[0.05] text-zinc-200 border-white/15 hover:bg-white/[0.1]'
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
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {activeSpeaker && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="speaker-brief-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
            onClick={() => setActiveSpeaker(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#111114] text-white border border-white/15 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-5 bg-zinc-900 aspect-[4/3] sm:aspect-auto">
                  <ResilientImage
                    src={activeSpeaker.image}
                    alt={activeSpeaker.imageAlt}
                    fallbackLabel={activeSpeaker.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="font-mono text-xs text-zinc-400">
                        <span className="font-semibold text-[#C8FF2E]">
                          {activeSpeaker.track}
                        </span>
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span className="tabular-nums">{activeSpeaker.sessionTime}</span>
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span>{activeSpeaker.room}</span>
                      </div>

                      <button
                        type="button"
                        aria-label="Close speaker brief"
                        onClick={() => setActiveSpeaker(null)}
                        className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <h3
                      id="speaker-brief-title"
                      className="mt-2 font-display text-2xl font-bold text-white"
                    >
                      {activeSpeaker.name}
                    </h3>
                    <p className="text-sm font-medium text-zinc-400">
                      {activeSpeaker.role} · {activeSpeaker.department}
                    </p>

                    <div className="mt-5 pt-4 border-t border-white/10">
                      <p className="text-xs font-semibold text-white">
                        {activeSpeaker.sessionTitle} ({activeSpeaker.duration})
                      </p>
                      <p className="mt-2 text-sm text-zinc-300 leading-relaxed">
                        {activeSpeaker.abstract}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const sid = activeSpeaker.sessionId;
                        setActiveSpeaker(null);
                        onSelectSession(sid);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-[#C8FF2E] cursor-pointer"
                    >
                      Jump to timetable
                      <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSaveSession(activeSpeaker.sessionId)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        savedSessionIds.includes(activeSpeaker.sessionId)
                          ? 'bg-white text-[#09090B]'
                          : 'bg-[#C8FF2E] text-[#09090B] hover:bg-[#D8FF66]'
                      }`}
                    >
                      {savedSessionIds.includes(activeSpeaker.sessionId)
                        ? 'Saved to Itinerary'
                        : 'Save to Itinerary'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
