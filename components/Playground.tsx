'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { PLAYGROUND_ITEMS, PlaygroundItem } from '@/data/projects';
import { GITHUB_LINK } from '@/data/social';
import { Reveal } from './motion';

/**
 * Playground as a framed bento stage: tiles morph between a series of layouts,
 * like a self-playing showreel. Each scene places tiles on a 12 × 6 grid; a
 * tile present in consecutive scenes glides and resizes into its new spot.
 */

const SCENE_MS = 3600;
const RED = '#F12020';

type TileKind = { item: number } | { special: 'stat' | 'quote' };
// [column start, column end, row start, row end] on a 12 × 6 grid (lines 1–13, 1–7).
type Area = [number, number, number, number];
type Placement = { tile: TileKind; area: Area };

const SCENES: Placement[][] = [
  [
    { tile: { item: 0 }, area: [1, 5, 1, 7] },
    { tile: { item: 1 }, area: [5, 9, 1, 7] },
    { tile: { item: 2 }, area: [9, 13, 1, 4] },
    { tile: { item: 3 }, area: [9, 13, 4, 7] },
  ],
  [
    { tile: { item: 2 }, area: [1, 13, 1, 3] },
    { tile: { special: 'quote' }, area: [1, 13, 3, 7] },
  ],
  [{ tile: { item: 3 }, area: [1, 13, 1, 7] }],
  [
    { tile: { special: 'stat' }, area: [1, 6, 1, 3] },
    { tile: { item: 4 }, area: [1, 6, 3, 7] },
    { tile: { item: 5 }, area: [6, 10, 1, 7] },
    { tile: { item: 6 }, area: [10, 13, 1, 7] },
  ],
  [
    { tile: { item: 5 }, area: [1, 5, 1, 7] },
    { tile: { special: 'stat' }, area: [5, 9, 1, 7] },
    { tile: { item: 6 }, area: [9, 13, 1, 7] },
  ],
];

const tileId = (t: TileKind) => ('item' in t ? PLAYGROUND_ITEMS[t.item].id : t.special);
const SPRING = { type: 'spring', stiffness: 70, damping: 18, mass: 1 } as const;

export default function Playground() {
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => setScene((s) => (s + 1) % SCENES.length), SCENE_MS);
    return () => clearTimeout(timer);
  }, [scene, paused]);

  return (
    <section id="playground" className="w-full py-24 md:py-32 px-4 md:px-12 bg-neutral-950 border-t border-white/10">
      <Reveal className="max-w-7xl mx-auto">
        <div
          className="relative rounded-[1.75rem] md:rounded-[2.5rem] bg-black border border-white/10 p-3 md:p-5 flex flex-col gap-3 md:gap-5 h-[620px] md:h-[min(88vh,760px)]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {/* Stage header */}
          <div className="flex items-center justify-between gap-4 px-1">
            <span className="inline-flex items-center gap-2 rounded-full bg-white text-black px-4 py-2 text-xs font-mono font-semibold uppercase tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: RED }} />
              Playground
            </span>
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline text-[11px] font-mono text-neutral-500 tabular-nums">
                {String(scene + 1).padStart(2, '0')} / {String(SCENES.length).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Playground scenes">
                {SCENES.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={i === scene}
                    aria-label={`Show scene ${i + 1}`}
                    onClick={() => setScene(i)}
                    className="relative h-1.5 w-6 md:w-9 rounded-full bg-white/15 overflow-hidden"
                  >
                    {i === scene && (
                      <motion.span
                        key={`${scene}-${paused}`}
                        className="absolute inset-y-0 left-0 bg-white rounded-full"
                        initial={{ width: paused ? '100%' : '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: paused ? 0 : SCENE_MS / 1000, ease: 'linear' }}
                      />
                    )}
                    {i < scene && <span className="absolute inset-0 bg-white/50 rounded-full" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bento stage */}
          <LayoutGroup>
            <div className="relative flex-1 min-h-0 grid grid-cols-12 grid-rows-6 gap-2 md:gap-4">
              <AnimatePresence mode="popLayout">
                {SCENES[scene].map(({ tile, area }) => {
                  const id = tileId(tile);
                  const wide = area[1] - area[0] >= 6;
                  const tall = area[3] - area[2] >= 4;
                  return (
                    <motion.div
                      key={id}
                      layoutId={id}
                      layout
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={SPRING}
                      style={{ gridColumn: `${area[0]} / ${area[1]}`, gridRow: `${area[2]} / ${area[3]}`, borderRadius: 24 }}
                      className="relative overflow-hidden min-w-0 min-h-0"
                    >
                      {'item' in tile ? (
                        <ItemTile item={PLAYGROUND_ITEMS[tile.item]} big={wide && tall} wide={wide} />
                      ) : tile.special === 'stat' ? (
                        <StatTile />
                      ) : (
                        <QuoteTile />
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </LayoutGroup>

          {/* Stage footer */}
          <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-8 px-1">
            <h2 className="text-2xl md:text-3xl font-light tracking-tight text-white shrink-0">Playground</h2>
            <p className="text-[11px] md:text-xs text-neutral-400 font-light leading-relaxed max-w-xl md:flex-1">
              Small experiments, prototypes and live builds made out of pure curiosity. Hover to pause, tap a tile to visit it.
            </p>
            <a
              href={GITHUB_LINK.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="VIEW GITHUB ↗"
              className="group self-start md:self-auto inline-flex items-center shrink-0"
            >
              <span className="rounded-full bg-white text-black text-xs font-semibold px-5 py-3 group-hover:bg-neutral-200 transition-colors">
                More on GitHub
              </span>
              <span className="-ml-1 w-10 h-10 rounded-full bg-white text-black flex items-center justify-center group-hover:rotate-[-45deg] transition-transform duration-300">
                <ArrowDownRight className="w-4 h-4" />
              </span>
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/** One experiment: an accent-lit gradient panel with its details. */
function ItemTile({ item, big, wide }: { item: PlaygroundItem; big: boolean; wide: boolean }) {
  const Wrapper = item.link ? 'a' : 'div';
  return (
    <Wrapper
      {...(item.link
        ? { href: item.link, target: '_blank', rel: 'noopener noreferrer', 'data-cursor': 'VISIT ↗' }
        : {})}
      className="group absolute inset-0 block bg-neutral-900"
    >
      {/* Generated visual: layered accent glows on a dark panel */}
      <div
        aria-hidden
        className="absolute inset-0 transition-transform duration-[1.2s] ease-out group-hover:scale-110"
        style={{
          background: `radial-gradient(60% 70% at 75% 20%, ${item.accentColor}cc, transparent 70%),
                       radial-gradient(50% 60% at 15% 90%, ${item.accentColor}66, transparent 70%),
                       linear-gradient(160deg, #1a1a1a, #0a0a0a)`,
        }}
      />
      <div aria-hidden className="absolute inset-0 subtle-noise opacity-60" />
      <span
        aria-hidden
        className="absolute -right-3 -bottom-8 font-bold leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.18)] select-none"
        style={{ fontSize: big ? '16rem' : wide ? '9rem' : '7rem' }}
      >
        {item.number}
      </span>

      <motion.div layout="position" className="relative h-full flex flex-col justify-between p-3 md:p-6">
        <div className="flex items-start justify-between gap-2">
          <span className="rounded-full bg-black/40 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[9px] md:text-[10px] font-mono uppercase tracking-widest text-white/90 truncate">
            {item.category}
          </span>
          {item.link ? (
            <span className="shrink-0 w-8 h-8 md:w-9 md:h-9 rounded-full bg-white text-black flex items-center justify-center group-hover:rotate-45 transition-transform duration-300">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          ) : (
            item.status && (
              <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-amber-400 text-black px-2.5 py-1 text-[9px] md:text-[10px] font-mono uppercase tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
                {item.status}
              </span>
            )
          )}
        </div>

        <div className="space-y-2">
          <h3
            className={`font-bold tracking-tight text-white leading-[0.95] ${
              big ? 'text-4xl md:text-7xl' : 'text-base md:text-2xl'
            }`}
          >
            {item.title}
          </h3>
          {(big || wide) && (
            <p className="hidden sm:block max-w-md text-xs md:text-sm text-white/70 font-light leading-relaxed">
              {item.description}
            </p>
          )}
        </div>
      </motion.div>
    </Wrapper>
  );
}

/** Solid brand-red stat tile, like the reference's accent panel. */
function StatTile() {
  return (
    <div className="absolute inset-0 flex flex-col justify-between p-3 md:p-6 text-black" style={{ backgroundColor: RED }}>
      <motion.p layout="position" className="text-4xl md:text-7xl font-bold tracking-tighter leading-none">
        +{PLAYGROUND_ITEMS.length}
      </motion.p>
      <motion.p layout="position" className="text-xs md:text-base font-medium leading-snug max-w-[14rem]">
        Experiments shipped, from curiosity to production code.
      </motion.p>
    </div>
  );
}

const QUOTE = 'Built out of pure curiosity, shipped with care.';

/** Light tile where a statement types itself in. */
function QuoteTile() {
  return (
    <div className="absolute inset-0 bg-[#e8e8e8] flex items-center justify-center p-6">
      <p className="text-2xl sm:text-4xl md:text-6xl font-light tracking-tight text-black text-center max-w-4xl leading-tight">
        {QUOTE.split('').map((ch, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 + i * 0.035, duration: 0.01 }}
          >
            {ch}
          </motion.span>
        ))}
      </p>
    </div>
  );
}
