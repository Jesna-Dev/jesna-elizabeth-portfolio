'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ShowcaseProject } from '@/data/projects';

/**
 * Decorative layer of project cards drifting slowly behind the "View All Work"
 * button: a preview of the zero-gravity view. Not interactive.
 */

// Where each card floats, in % of the area. Spread around the edges so the
// middle stays clear for the button. `depth` 0 = far (small, dim, soft), 1 = near.
const SLOTS = [
  { left: 4, top: 8, depth: 0.9, rot: -8 },
  { left: 76, top: 4, depth: 0.7, rot: 6 },
  { left: 22, top: 62, depth: 0.5, rot: 5, desktopOnly: true },
  { left: 84, top: 58, depth: 1, rot: -5 },
  { left: 40, top: -2, depth: 0.35, rot: 3, desktopOnly: true },
  { left: 60, top: 70, depth: 0.6, rot: -10 },
  { left: -2, top: 60, depth: 0.45, rot: 9, desktopOnly: true },
  { left: 58, top: 18, depth: 0.25, rot: -4, desktopOnly: true },
];

export default function FloatingTeaser({ projects }: { projects: ShowcaseProject[] }) {
  const reduced = useReducedMotion();

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {SLOTS.slice(0, projects.length).map((slot, i) => {
        const project = projects[i];
        // Deterministic per-card variety, so server and client render the same.
        const driftX = 14 + ((i * 7) % 11);
        const driftY = 18 + ((i * 5) % 13);
        const duration = 9 + ((i * 3) % 6);
        return (
          <motion.div
            key={project.slug}
            className={`absolute w-[130px] sm:w-[190px] ${slot.desktopOnly ? 'hidden md:block' : ''}`}
            style={{
              left: `${slot.left}%`,
              top: `${slot.top}%`,
              scale: 0.7 + slot.depth * 0.3,
              opacity: 0.25 + slot.depth * 0.35,
              filter: slot.depth < 0.5 ? `blur(${(0.5 - slot.depth) * 6}px)` : undefined,
              zIndex: Math.round(slot.depth * 10),
            }}
            initial={{ rotate: slot.rot }}
            animate={
              reduced
                ? undefined
                : {
                    x: [0, driftX, -driftX * 0.6, 0],
                    y: [0, -driftY, driftY * 0.7, 0],
                    rotate: [slot.rot, slot.rot + 4, slot.rot - 3, slot.rot],
                  }
            }
            transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
          >
            <div className="rounded-xl border border-white/10 bg-neutral-900 p-2 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.9)]">
              <div className="relative aspect-[16/10] rounded-md overflow-hidden bg-[#0A0A0C]">
                {project.showcaseImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={project.showcaseImage}
                    alt=""
                    loading="lazy"
                    draggable={false}
                    className="absolute inset-0 w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className={`absolute inset-0 bg-gradient-to-br ${project.heroGradient}`} />
                )}
              </div>
              <p className="mt-2 px-0.5 text-[10px] sm:text-xs font-bold text-white truncate">
                {project.title}
              </p>
            </div>
          </motion.div>
        );
      })}

      {/* Darken the centre so the button and its caption stay readable */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,10,10,0.95)_0%,rgba(10,10,10,0.6)_35%,transparent_70%)] z-20" />
    </div>
  );
}
