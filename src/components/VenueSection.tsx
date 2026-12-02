import { useState } from 'react';
import { ArrowUpRight, Check, Clock, Copy, Mail, MapPin } from 'lucide-react';
import { CAMPUS_ROOMS, EVENT_INFO, SCHEDULE_ITEMS } from '../data/eventData';

interface VenueSectionProps {
  onOpenRegister: () => void;
  onSelectSession: (sessionId: string) => void;
}

export function VenueSection({
  onOpenRegister,
  onSelectSession,
}: VenueSectionProps) {
  const [copied, setCopied] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string>(CAMPUS_ROOMS[0].id);

  const activeRoom =
    CAMPUS_ROOMS.find((room) => room.id === selectedRoomId) || CAMPUS_ROOMS[0];
  const linkedSessions = SCHEDULE_ITEMS.filter((item) =>
    activeRoom.sessionIds.includes(item.id)
  );

  const handleCopyAddress = async () => {
    const fullAddress = EVENT_INFO.addressLines.join(', ');
    try {
      await navigator.clipboard.writeText(fullAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="venue"
      className="py-16 lg:py-24 bg-[#09090B] text-white border-b border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold tracking-wider uppercase text-[#C8FF2E]">
              04 · Venue & Floor Directory
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-white tracking-tight text-balance">
              Visit CS Block at DHA Phase VI
            </h2>
            <p className="mt-4 text-[15px] text-zinc-300 leading-relaxed max-w-[60ch]">
              Check-in opens at 08:45 at the Computer Science foyer. Present your digital visitor pass or Roll Number at reception to collect your event lanyard.
            </p>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 border border-white/10 rounded-2xl bg-white/[0.03]">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-zinc-400">
                  <MapPin className="w-4 h-4 text-[#C8FF2E]" aria-hidden="true" />
                  <span>CAMPUS ADDRESS</span>
                </div>
                <address className="mt-3 not-italic text-sm text-white leading-relaxed font-medium">
                  {EVENT_INFO.addressLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] rounded-lg transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#C8FF2E]" aria-hidden="true" />
                      Address copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy address
                    </>
                  )}
                </button>
              </div>

              <div className="p-5 border border-white/10 rounded-2xl bg-white/[0.03] flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-zinc-400">
                    <Clock className="w-4 h-4 text-[#C8FF2E]" aria-hidden="true" />
                    <span>EVENT HOURS</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-white">
                    <time dateTime="2026-12-15T09:00">15 December 2026, 9:00 AM</time>
                  </p>
                  <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                    Morning block 09:00 – 12:30 · Afternoon block 13:30 – 15:30.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10">
                  <a
                    href={`mailto:${EVENT_INFO.email}`}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#C8FF2E] hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    {EVENT_INFO.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-6 border border-white/10 rounded-2xl p-5 sm:p-6 bg-white/[0.03]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                <p className="font-mono text-xs font-semibold text-white">
                  CS BLOCK ROOM DIRECTORY
                </p>
                <div
                  role="tablist"
                  aria-label="Campus rooms"
                  className="inline-flex flex-wrap gap-1.5"
                >
                  {CAMPUS_ROOMS.map((room) => {
                    const active = room.id === activeRoom.id;
                    return (
                      <button
                        key={room.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedRoomId(room.id)}
                        className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#C8FF2E] text-[#09090B]'
                            : 'bg-white/[0.05] text-zinc-300 border border-white/10 hover:text-white'
                        }`}
                      >
                        {room.name.split('·')[0].trim()}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-5 grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {activeRoom.name}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-zinc-400">
                    {activeRoom.wing}
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span className="tabular-nums">{activeRoom.capacity}</span>
                  </p>
                  <p className="mt-2.5 text-xs text-zinc-300 leading-relaxed">
                    {activeRoom.focus}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    Scheduled Sessions
                  </p>
                  {linkedSessions.map((session) => (
                    <button
                      key={session.id}
                      type="button"
                      onClick={() => onSelectSession(session.id)}
                      className="w-full flex items-center justify-between gap-3 p-3 bg-white/[0.04] border border-white/10 hover:border-[#C8FF2E] rounded-xl text-left transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] font-semibold text-[#C8FF2E] tabular-nums">
                          {session.time} – {session.endTime}
                        </p>
                        <p className="text-xs font-semibold text-white truncate">
                          {session.title}
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 bg-white text-[#09090B] rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="font-mono text-xs font-semibold tracking-wider uppercase text-zinc-500">
                Check-In Guide
              </p>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#09090B]">
                Ready for Open Day?
              </h3>
              <ul className="mt-6 space-y-4 text-sm text-zinc-700 leading-relaxed">
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs font-bold text-[#09090B] mt-0.5 tabular-nums">
                    01
                  </span>
                  <span>
                    Issue your digital visitor pass online to receive an instant verification reference code.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs font-bold text-[#09090B] mt-0.5 tabular-nums">
                    02
                  </span>
                  <span>
                    Present your student ID card or printed pass at the DHA Phase VI main reception.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs font-bold text-[#09090B] mt-0.5 tabular-nums">
                    03
                  </span>
                  <span>
                    Include up to 3 accompanying parents, teachers, or peers on a single registration.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-zinc-200 space-y-3">
              <button
                type="button"
                onClick={onOpenRegister}
                className="w-full py-3.5 px-4 text-sm font-semibold text-white bg-[#09090B] hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
              >
                Open Visitor Pass Portal
              </button>
              <p className="font-mono text-[11px] text-center text-zinc-500">
                INSTANT CONFIRMATION · ROLL NO. SUPPORTED
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
