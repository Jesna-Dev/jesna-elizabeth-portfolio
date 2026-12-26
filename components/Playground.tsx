'use client';

import React, { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import { motion, useInView } from 'framer-motion';
import { PLAYGROUND_ITEMS, PlaygroundItem } from '@/data/projects';
import { GITHUB_LINK } from '@/data/social';
import { ArrowUpRight, Sparkles, Terminal } from 'lucide-react';
import Magnetic from './Magnetic';
import BuildAgents, { AgentControls, BuildSlot } from './BuildAgents';
import { Reveal, SectionHeading, Spotlight } from './motion';

const ALL_IDS = PLAYGROUND_ITEMS.map((item) => item.id);

const reducedMotion = {
  subscribe: (cb: () => void) => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', cb);
    return () => mq.removeEventListener('change', cb);
  },
  get: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  server: () => false,
};

export default function Playground() {
  const reduced = useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, reducedMotion.server);

  // Agents build the cards one by one as they scroll into view; `build` counts replays.
  const [build, setBuild] = useState(0);
  const [built, setBuilt] = useState<string[]>([]);
  const [agentsOn, setAgentsOn] = useState(true);
  const gridRef = useRef<HTMLDivElement>(null);
  const gridInView = useInView(gridRef);
  const onBuild = useCallback((id: string) => {
    setBuilt((ids) => (ids.includes(id) ? ids : [...ids, id]));
  }, []);
  const toggleAgents = () => {
    setBuilt(ALL_IDS);
    setAgentsOn((on) => !on);
  };
  const rebuild = () => {
    setBuilt([]);
    setAgentsOn(true);
    setBuild((n) => n + 1);
  };

  return (
    <section id="playground" className="w-full py-32 px-6 md:px-12 bg-neutral-950 border-t border-white/10 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="mb-20 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <SectionHeading eyebrow="// Experimental Motion & Code" lines={['Playground']} />
          <Reveal delay={0.2} className="max-w-md">
            <p className="text-sm md:text-base text-neutral-400 font-light">
              Small experiments, prototypes, spatial soundscapes, and interactive concepts built out of pure curiosity.
            </p>
            {!reduced && (
              <div className="mt-5">
                <AgentControls running={agentsOn} onToggle={toggleAgents} onRebuild={rebuild} />
              </div>
            )}
          </Reveal>
        </div>

        <div ref={gridRef} className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {PLAYGROUND_ITEMS.map((item) => (
            <BuildSlot
              key={item.id}
              id={item.id}
              title={item.title}
              built={reduced || built.includes(item.id)}
              onBuild={onBuild}
            >
              <PlaygroundCard item={item} />
            </BuildSlot>
          ))}
          {!reduced && agentsOn && gridInView && (
            <BuildAgents key={build} areaRef={gridRef} onBuild={onBuild} />
          )}
        </div>

        {/* GitHub link, matching the Behance link under Selected Work */}
        <div className="mt-20 flex flex-col items-center gap-4 text-center">
          <p className="text-sm text-neutral-400 font-light max-w-md">
            More experiments, side projects, and code live on GitHub.
          </p>
          <Magnetic>
            <a
              href={GITHUB_LINK.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="VIEW GITHUB ↗"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-white text-black font-semibold text-sm hover:bg-neutral-200 transition-colors shadow-xl group"
            >
              <span>View More Projects on GitHub</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

function PlaygroundCard({ item }: { item: PlaygroundItem }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setMousePos({ x: x * 0.15, y: y * 0.15 });
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setMousePos({ x: 0, y: 0 });
      }}
      data-cursor={item.link ? 'VISIT ↗' : 'DRAG ↔'}
      className="group relative rounded-2xl border border-white/10 bg-neutral-900/60 p-6 flex flex-col justify-between h-[340px] overflow-hidden hover:border-white/30 hover:-translate-y-1 transition-all duration-300 shadow-xl"
    >
      <Spotlight color={`${item.accentColor}2e`} />
      {/* Whole card links out when the experiment has a live URL */}
      {item.link && (
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${item.title} in a new tab`}
          className="absolute inset-0 z-20"
        />
      )}

      {/* Background Interactive Ambient Motion */}
      <motion.div
        animate={{
          x: item.interactionType === 'shift' && isHovered ? mousePos.x * 2 : 0,
          y: item.interactionType === 'shift' && isHovered ? mousePos.y * 2 : 0,
          rotate: item.interactionType === 'rotate' && isHovered ? 12 : 0,
          scale: item.interactionType === 'zoom' && isHovered ? 1.15 : 1,
        }}
        transition={{ type: 'spring', stiffness: 120, damping: 15 }}
        className="absolute inset-0 p-6 flex items-center justify-center pointer-events-none opacity-40 group-hover:opacity-80 transition-opacity"
      >
        <div
          className="w-44 h-44 rounded-full blur-2xl opacity-50"
          style={{ backgroundColor: item.accentColor }}
        />
        <div className="absolute inset-0 flex items-center justify-center font-mono text-xs text-neutral-500">
          <Terminal className="w-16 h-16 text-white/10 group-hover:text-white/20 transition-colors" />
        </div>
      </motion.div>

      {/* Card Header */}
      <div className="flex justify-between items-start z-10">
        <span className="text-xs font-mono text-neutral-500">{item.number}</span>
        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-neutral-300 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">
          <Sparkles className="w-3 h-3 text-amber-400" />
          {item.category}
        </span>
      </div>

      {/* Card Content */}
      <div className="z-10 space-y-2">
        <h3 className="text-2xl font-bold tracking-tight text-white group-hover:translate-x-2 transition-transform">
          {item.title}
        </h3>
        <p className="text-xs text-neutral-400 font-light leading-relaxed">
          {item.description}
        </p>
      </div>

      {/* Bottom Footer */}
      <div className="z-10 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-neutral-500 uppercase tracking-widest">
        <span>Interaction: {item.interactionType}</span>
        {item.status && !item.link ? (
          <span className="inline-flex items-center gap-2 text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            {item.status}
          </span>
        ) : (
          <span className="text-white group-hover:text-[#F12020] transition-colors">
            {item.link
              ? item.link.includes('github.com') ? 'View Code ↗' : 'Visit Site ↗'
              : 'Case Study'}
          </span>
        )}
      </div>
    </motion.div>
  );
}
