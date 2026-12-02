import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { EVENT_INFO } from '../data/eventData';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onOpenRegister: () => void;
  onExploreProgramme: () => void;
}

const EVENT_TARGET_MS = new Date('2026-12-15T09:00:00+05:00').getTime();

function computeTimeLeft() {
  const diff = Math.max(0, EVENT_TARGET_MS - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function HeroSection({
  onOpenRegister,
  onExploreProgramme,
}: HeroSectionProps) {
  const [countdown, setCountdown] = useState(computeTimeLeft);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeTimeLeft());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const pad = (val: number) => String(val).padStart(2, '0');

  return (
    <section
      id="top"
      className="relative bg-[#09090B] text-white conference-grid border-b border-white/10 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 conference-spotlight pointer-events-none"
      />

      <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 pt-12 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between py-2"
          >
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-zinc-400">
                <span className="text-[#C8FF2E] font-medium">15 DECEMBER 2026</span>
                <span aria-hidden="true" className="text-zinc-700">/</span>
                <span>LAHORE GARRISON UNIVERSITY</span>
                <span aria-hidden="true" className="text-zinc-700">/</span>
                <span>DHA PHASE VI</span>
              </div>

              <h1
                className="mt-5 font-display font-extrabold tracking-tight text-white text-balance"
                style={{ fontSize: 'clamp(2.65rem, 5.4vw, 4.65rem)', lineHeight: 1.02 }}
              >
                Department of Computer Science Open Day
              </h1>

              <p className="mt-6 text-base sm:text-lg text-zinc-300 leading-relaxed max-w-[58ch]">
                Meet the department. Meet your future. Experience practical computing up close—AI keynotes, live web engineering workshops, security defense sandboxes, and student capstones.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#09090B] bg-[#C8FF2E] hover:bg-[#D8FF66] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8FF2E]"
                >
                  Reserve Visitor Pass
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onExploreProgramme}
                  className="inline-flex items-center px-5 py-3.5 text-sm font-semibold text-white bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Programme
                </button>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10">
              <p className="font-mono text-[11px] tracking-wider uppercase text-zinc-400">
                Countdown to Doors Open · 09:00 PKT
              </p>
              <div className="mt-3 grid grid-cols-4 gap-3 max-w-md">
                {[
                  { value: pad(countdown.days), label: 'Days' },
                  { value: pad(countdown.hours), label: 'Hours' },
                  { value: pad(countdown.minutes), label: 'Min' },
                  { value: pad(countdown.seconds), label: 'Sec' },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2.5"
                  >
                    <p className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums leading-none">
                      {unit.value}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-zinc-400">
                      {unit.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col gap-4"
          >
            <figure className="relative flex-1 rounded-2xl overflow-hidden border border-white/15 bg-zinc-900 min-h-[260px] lg:min-h-[340px]">
              <ResilientImage
                src={EVENT_INFO.labImage}
                alt={EVENT_INFO.labImageAlt}
                fallbackLabel="CS Teaching Lab · Open for Tours"
                className="w-full h-full lg:h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/25 to-transparent pointer-events-none"
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-5">
                <p className="font-mono text-[11px] text-[#C8FF2E]">
                  LAHORE GARRISON UNIVERSITY · DHA PHASE VI
                </p>
                <p className="mt-1 text-sm font-medium text-white leading-snug">
                  Main campus grounds and CS Block, open for tours and live demonstrations.
                </p>
              </figcaption>
            </figure>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
                <p className="font-mono text-xs text-zinc-400">Schedule</p>
                <div className="mt-3">
                  <p className="font-display text-2xl font-bold text-white tabular-nums">
                    05 Sessions
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Morning & afternoon blocks
                  </p>
                </div>
              </div>

              <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
                <p className="font-mono text-xs text-zinc-400">Admission</p>
                <div className="mt-3">
                  <p className="font-display text-2xl font-bold text-[#C8FF2E] tabular-nums">
                    Free Pass
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Students, teachers & guests
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
