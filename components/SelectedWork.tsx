'use client';

import React, { useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Orbit } from 'lucide-react';
import { BEHANCE_PROJECTS, FEATURED_PROJECTS, ShowcaseProject } from '@/data/projects';
import { SOCIAL_LINKS } from '@/data/social';
import Magnetic from './Magnetic';
import ZeroGravityWork from './ZeroGravityWork';
import FloatingTeaser from './FloatingTeaser';

const BEHANCE_PROFILE =
  SOCIAL_LINKS.find((social) => social.id === 'behance')?.href ??
  'https://www.behance.net/jesnakelizabe';

/** Featured case studies first, then the rest of the Behance work. */
const PROJECTS: ShowcaseProject[] = [...FEATURED_PROJECTS, ...BEHANCE_PROJECTS];

function projectLink(project: ShowcaseProject) {
  const href = project.liveUrl || project.behanceUrl || `/work/${project.slug}`;
  const isExternal = Boolean(project.liveUrl || project.behanceUrl);
  return { href, isExternal };
}

export default function SelectedWork() {
  const [showAll, setShowAll] = useState(false);
  // The overlay is only portalled in after the first open, so server and client markup match.
  const [opened, setOpened] = useState(false);
  const closeAll = useCallback(() => setShowAll(false), []);

  return (
    <section id="work" className="w-full py-32 bg-neutral-950 overflow-hidden">
      {/* Section Header */}
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-500 block mb-3">
              {'// Selected Work'}
            </span>
            <h2 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight text-white uppercase">
              Selected Work
            </h2>
          </div>
          <p className="max-w-md text-sm md:text-base text-neutral-400 font-light">
            A collection of digital products, interfaces, and expressive web experiences designed to solve meaningful human problems.
          </p>
        </div>
      </div>

      {/* Opens every project floating in zero gravity */}
      <div className="relative max-w-7xl mx-auto h-[460px] sm:h-[520px] px-6 flex flex-col items-center justify-center gap-4 text-center">
        <FloatingTeaser projects={PROJECTS} />
        <p className="relative z-30 text-sm text-neutral-400 font-light max-w-md">
          {PROJECTS.length} projects, floating free. Grab them, throw them, open any one.
        </p>
        <div className="relative z-30">
        <Magnetic>
          <button
            type="button"
            onClick={() => {
              setOpened(true);
              setShowAll(true);
            }}
            data-cursor="ALL WORK"
            className="inline-flex items-center gap-3 px-10 py-5 rounded-full bg-white text-black font-semibold text-base hover:bg-neutral-200 transition-colors shadow-xl group"
          >
            <Orbit className="w-5 h-5 group-hover:rotate-180 transition-transform duration-700" />
            <span>View All Work</span>
          </button>
        </Magnetic>
        </div>
      </div>

      {opened &&
        createPortal(
          <AnimatePresence>
            {showAll && (
              <ZeroGravityWork projects={PROJECTS} linkFor={projectLink} onClose={closeAll} />
            )}
          </AnimatePresence>,
          document.body,
        )}

      {/* Full Archive Link */}
      <div className="mt-12 px-6 flex flex-col items-center gap-4 text-center">
        <p className="text-sm text-neutral-400 font-light max-w-md">
          More case studies, explorations, and visual work live on Behance.
        </p>
        <Magnetic>
          <a
            href={BEHANCE_PROFILE}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="VIEW BEHANCE ↗"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full border border-white/20 bg-white/5 text-white font-semibold text-sm hover:bg-white hover:text-black transition-colors group"
          >
            <span>View Full Portfolio on Behance</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        </Magnetic>
      </div>
    </section>
  );
}
