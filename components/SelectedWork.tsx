'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BEHANCE_PROJECTS, FEATURED_PROJECTS, ShowcaseProject } from '@/data/projects';
import { SOCIAL_LINKS } from '@/data/social';
import Magnetic from './Magnetic';
import WorkCloud from './WorkCloud';
import { Reveal, SectionHeading } from './motion';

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
  return (
    <section id="work" className="w-full py-20 md:py-24 bg-neutral-950 overflow-hidden">
      {/* Headline in a 3D globe of project images */}
      <WorkCloud projects={PROJECTS} linkFor={projectLink}>
        <SectionHeading
          eyebrow="// Selected Work"
          lines={['Selected', 'Work']}
          className="text-[9vw] sm:text-[6.5vw] md:text-[4.5rem] !leading-[0.9] drop-shadow-[0_8px_40px_rgba(0,0,0,0.8)]"
        />
        <Reveal delay={0.3} className="mt-5 max-w-xs">
          <p className="text-sm text-neutral-300 font-light drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
            Digital products, interfaces and web experiences designed to solve meaningful human problems.
          </p>
        </Reveal>
      </WorkCloud>

      {/* Full Archive Link */}
      <div className="mt-8 px-6 flex flex-col items-center gap-4 text-center">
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
