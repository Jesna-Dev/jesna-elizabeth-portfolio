'use client';

import React from 'react';
import { MotionConfig, motion } from 'framer-motion';

/**
 * Shared motion building blocks so every section moves the same way.
 */

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** Honours the visitor's "reduce motion" setting for every framer-motion animation on the page. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Fades and lifts its children into view once, when scrolled to. */
export function Reveal({
  children,
  delay = 0,
  y = 30,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Section heading: the small mono label fades in, then each line of the title
 * slides up out of a mask, the same move as the hero's display word.
 */
export function SectionHeading({
  eyebrow,
  lines,
  className = 'text-4xl sm:text-5xl md:text-7xl',
}: {
  eyebrow: string;
  lines: React.ReactNode[];
  className?: string;
}) {
  return (
    <div>
      <motion.span
        className="text-xs font-mono uppercase tracking-widest text-neutral-500 block mb-3"
        initial={{ opacity: 0, x: -12 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
      >
        {eyebrow}
      </motion.span>
      <h2 className={`${className} font-bold tracking-tight text-white uppercase leading-[0.95]`}>
        {lines.map((line, i) => (
          <span key={i} className="block overflow-hidden pb-[0.06em]">
            <motion.span
              className="block"
              initial={{ y: '105%' }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.1 + i * 0.1, ease: EASE_OUT }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </h2>
    </div>
  );
}

/**
 * Cursor spotlight for cards. Spread `spotlightHandlers` on a `relative group`
 * element and render <Spotlight /> inside it. The position goes into CSS
 * variables, so moving the mouse never re-renders React.
 */
export const spotlightHandlers = {
  onMouseMove: (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  },
};

export function Spotlight({ color = 'rgba(241, 32, 32, 0.14)', size = 360 }: { color?: string; size?: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
      style={{
        background: `radial-gradient(${size}px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${color}, transparent 70%)`,
      }}
    />
  );
}
