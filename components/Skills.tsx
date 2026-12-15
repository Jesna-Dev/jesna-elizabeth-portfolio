'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { SKILLS, SkillItem } from '@/data/projects';
import { motion, AnimatePresence } from 'framer-motion';
import { SectionHeading } from './motion';

// Dragging only on mouse/trackpad, so the words never block scrolling on touch screens.
const finePointer = {
  subscribe: (cb: () => void) => {
    const mq = window.matchMedia('(pointer: fine)');
    mq.addEventListener('change', cb);
    return () => mq.removeEventListener('change', cb);
  },
  get: () => window.matchMedia('(pointer: fine)').matches,
  server: () => false,
};

export default function Skills() {
  const [hoveredSkill, setHoveredSkill] = useState<SkillItem | null>(null);
  const canDrag = useSyncExternalStore(finePointer.subscribe, finePointer.get, finePointer.server);

  return (
    <section className="w-full py-32 px-6 md:px-12 bg-neutral-950 border-t border-white/10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeading eyebrow="// Toolkit & Capabilities" lines={['Tools & Skills']} />
          {canDrag && (
            <span className="text-xs font-mono text-neutral-600">Zero gravity: drag a word and let go</span>
          )}
        </div>

        {/* Interactive Typography Wall */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          {SKILLS.map((skill, i) => (
            <motion.button
              key={skill.name}
              type="button"
              onMouseEnter={() => setHoveredSkill(skill)}
              onMouseLeave={() => setHoveredSkill(null)}
              onFocus={() => setHoveredSkill(skill)}
              onBlur={() => setHoveredSkill(null)}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
              drag={canDrag}
              dragSnapToOrigin
              dragElastic={0.6}
              whileDrag={{ scale: 1.1, rotate: -4, zIndex: 10 }}
              data-cursor={canDrag ? 'DRAG' : undefined}
              className="relative text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-neutral-500 hover:text-white transition-colors duration-200 focus:outline-none focus-visible:text-white cursor-grab active:cursor-grabbing"
            >
              <motion.span
                className="inline-block"
                animate={{ y: [0, -6 - (i % 3) * 2, 0], rotate: [0, i % 2 ? 1.2 : -1.2, 0] }}
                transition={{ duration: 4 + (i % 4), repeat: Infinity, ease: 'easeInOut', delay: (i % 5) * 0.3 }}
              >
                {skill.name}
              </motion.span>
              <span className="ml-6 text-neutral-800 font-normal">/</span>
            </motion.button>
          ))}
        </div>

        {/* Floating Visual Skill Preview Tooltip Card */}
        <AnimatePresence>
          {hoveredSkill && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="mt-12 p-6 rounded-2xl bg-neutral-900 border border-white/20 max-w-md shadow-2xl flex items-start gap-4"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold font-mono text-lg shrink-0 shadow-lg"
                style={{ backgroundColor: hoveredSkill.color }}
              >
                {hoveredSkill.name.substring(0, 2).toUpperCase()}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-lg font-bold text-white">{hoveredSkill.name}</h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-neutral-300">
                    {hoveredSkill.category}
                  </span>
                </div>
                <p className="text-xs text-neutral-400 mt-1 font-light leading-relaxed">
                  {hoveredSkill.description}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
