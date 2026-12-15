'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { EASE_OUT, SectionHeading, Spotlight, spotlightHandlers } from './motion';

const STEPS = [
  {
    number: '01',
    title: 'DISCOVER',
    subtitle: 'Research & Strategy',
    description: 'Understand the users, business objectives, technical constraints, and domain problems deeply through interviews and audits.'
  },
  {
    number: '02',
    title: 'DESIGN',
    subtitle: 'System & Architecture',
    description: 'Turn insights into fluid user flows, responsive design tokens, high-contrast UI layouts, and interactive spring prototypes.'
  },
  {
    number: '03',
    title: 'DELIVER',
    subtitle: 'Engineering & Polish',
    description: 'Build polished, scalable, developer-ready frontends with clean documentation, zero-latency micro-animations, and production code.'
  }
];

export default function Process() {
  return (
    <section className="w-full py-32 px-6 md:px-12 bg-neutral-950 border-t border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-20">
          <SectionHeading eyebrow="// Methodology" lines={['Design Process']} />
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Line that draws across the three steps */}
          <motion.div
            aria-hidden
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, delay: 0.3, ease: EASE_OUT }}
            className="hidden md:block absolute left-8 right-8 top-[3.25rem] h-px origin-left bg-gradient-to-r from-[#F12020] via-white/30 to-transparent"
          />
          {STEPS.map((step, idx) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.8, delay: 0.2 + idx * 0.2, ease: EASE_OUT }}
              whileHover={{ y: -6 }}
              {...spotlightHandlers}
              className="group relative p-8 rounded-2xl bg-neutral-900 border border-white/10 flex flex-col justify-between h-[360px] overflow-hidden hover:border-white/30 transition-colors"
            >
              <Spotlight />
              {/* Oversized outlined step number */}
              <span
                aria-hidden
                className="pointer-events-none absolute -right-4 -bottom-10 text-[11rem] font-bold leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.07)] group-hover:[-webkit-text-stroke:1px_rgba(241,32,32,0.35)] transition-all duration-500"
              >
                {step.number}
              </span>
              <div className="relative">
                <span className="text-sm font-mono text-[#F12020] block mb-4">
                  {step.number} — {step.subtitle}
                </span>
                <h3 className="text-3xl font-bold tracking-tight text-white mb-4">
                  {step.title}
                </h3>
              </div>

              <p className="relative text-sm text-neutral-400 font-light leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
