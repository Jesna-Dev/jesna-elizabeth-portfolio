'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { ArrowUpRight, X } from 'lucide-react';
import type { ShowcaseProject } from '@/data/projects';

/**
 * Full-screen "zero gravity" view of every project. Cards drift, spin, bounce
 * off the screen edges and each other, and can be grabbed and thrown.
 * Positions are written straight to the DOM each frame, so React never re-renders mid-flight.
 */

const DRIFT_MIN = 18; // px/s — cards never quite come to rest
const DRIFT_MAX = 1400; // px/s — cap on a hard throw
const DRAG_CLICK_THRESHOLD = 6; // px moved before a press counts as a drag, not a click
const ENTRY_MS = 900;

interface Body {
  x: number; // centre
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number; // deg/s
  w: number;
  h: number;
  dragging: boolean;
}

interface Props {
  projects: ShowcaseProject[];
  linkFor: (p: ShowcaseProject) => { href: string; isExternal: boolean };
  onClose: () => void;
}

export default function ZeroGravityWork({ projects, linkFor, onClose }: Props) {
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const bodies = useRef<Body[]>([]);
  const lenis = useLenis();

  // Freeze the page behind the overlay; close on Escape.
  useEffect(() => {
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      lenis?.start();
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lenis, onClose]);

  // Physics loop.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    // Everything bursts out from the middle of the screen.
    bodies.current = projects.map((_, i) => {
      const el = cardRefs.current[i];
      const angle = (i / projects.length) * Math.PI * 2 + Math.random() * 0.6;
      const speed = reduced ? 0 : 260 + Math.random() * 260;
      const spread = reduced ? Math.min(W(), H()) * 0.35 : 0;
      return {
        x: W() / 2 + Math.cos(angle) * spread,
        y: H() / 2 + Math.sin(angle) * spread,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rot: (Math.random() - 0.5) * 30,
        vr: reduced ? 0 : (Math.random() - 0.5) * 24,
        w: el?.offsetWidth ?? 220,
        h: el?.offsetHeight ?? 200,
        dragging: false,
      };
    });

    const start = performance.now();
    let last = start;
    let raf = 0;

    const step = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const width = W();
      const height = H();
      const list = bodies.current;

      for (const b of list) {
        if (b.dragging) continue;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vr * dt;

        // Gentle air resistance after a throw, but keep a slow drift going.
        const speed = Math.hypot(b.vx, b.vy);
        if (speed > 120) {
          b.vx *= 0.985;
          b.vy *= 0.985;
        } else if (!reduced && speed < DRIFT_MIN) {
          const a = Math.random() * Math.PI * 2;
          b.vx += Math.cos(a) * 4;
          b.vy += Math.sin(a) * 4;
        }
        b.vr *= 0.995;

        // Bounce off the edges of the screen.
        const hw = b.w / 2;
        const hh = b.h / 2;
        if (b.x < hw) { b.x = hw; b.vx = Math.abs(b.vx) * 0.85; b.vr += b.vy * 0.02; }
        if (b.x > width - hw) { b.x = width - hw; b.vx = -Math.abs(b.vx) * 0.85; b.vr -= b.vy * 0.02; }
        if (b.y < hh) { b.y = hh; b.vy = Math.abs(b.vy) * 0.85; b.vr -= b.vx * 0.02; }
        if (b.y > height - hh) { b.y = height - hh; b.vy = -Math.abs(b.vy) * 0.85; b.vr += b.vx * 0.02; }
      }

      // Soft card-to-card collisions, treating each card as a circle.
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i];
          const b = list[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const minDist = (Math.min(a.w, a.h) + Math.min(b.w, b.h)) / 2;
          if (dist >= minDist) continue;
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) / 2;
          if (!a.dragging) { a.x -= nx * overlap; a.y -= ny * overlap; }
          if (!b.dragging) { b.x += nx * overlap; b.y += ny * overlap; }
          const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rel < 0) {
            const impulse = -rel * 0.9;
            if (!a.dragging) { a.vx -= nx * impulse; a.vy -= ny * impulse; }
            if (!b.dragging) { b.vx += nx * impulse; b.vy += ny * impulse; }
          }
        }
      }

      // Pop-in scale on open (ease-out-back).
      const t = Math.min(1, (now - start) / ENTRY_MS);
      const c = 1.6;
      const scale = 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);

      list.forEach((b, i) => {
        const el = cardRefs.current[i];
        if (!el) return;
        const s = b.dragging ? scale * 1.06 : scale;
        el.style.transform = `translate3d(${b.x - b.w / 2}px, ${b.y - b.h / 2}px, 0) rotate(${b.rot}deg) scale(${s})`;
      });

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [projects]);

  // Grab-and-throw.
  const drag = useRef<{
    index: number;
    offsetX: number;
    offsetY: number;
    startX: number;
    startY: number;
    moved: boolean;
    samples: { x: number; y: number; t: number }[];
  } | null>(null);

  const onPointerDown = (i: number) => (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.button !== 0) return;
    const b = bodies.current[i];
    if (!b) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    b.dragging = true;
    b.vx = b.vy = 0;
    drag.current = {
      index: i,
      offsetX: e.clientX - b.x,
      offsetY: e.clientY - b.y,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      samples: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }],
    };
    e.currentTarget.style.zIndex = String(10 + projects.length);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const d = drag.current;
    if (!d) return;
    const b = bodies.current[d.index];
    b.x = e.clientX - d.offsetX;
    b.y = e.clientY - d.offsetY;
    if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > DRAG_CLICK_THRESHOLD) d.moved = true;
    const now = e.timeStamp;
    d.samples.push({ x: e.clientX, y: e.clientY, t: now });
    while (d.samples.length > 2 && now - d.samples[0].t > 80) d.samples.shift();
  };

  const onPointerUp = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const d = drag.current;
    if (!d) return;
    const b = bodies.current[d.index];
    b.dragging = false;
    const first = d.samples[0];
    const lastS = d.samples[d.samples.length - 1];
    const dt = Math.max(16, lastS.t - first.t) / 1000;
    let vx = (lastS.x - first.x) / dt;
    let vy = (lastS.y - first.y) / dt;
    const speed = Math.hypot(vx, vy);
    if (speed > DRIFT_MAX) { vx *= DRIFT_MAX / speed; vy *= DRIFT_MAX / speed; }
    b.vx = vx;
    b.vy = vy;
    b.vr += vx * 0.03;
    e.currentTarget.style.zIndex = '';
    // Leave `drag.current` set until the click handler has seen whether this was a drag.
    setTimeout(() => { drag.current = null; }, 0);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="All work"
      data-lenis-prevent
      className="fixed inset-0 z-[200] bg-neutral-950/95 backdrop-blur-md overflow-hidden select-none touch-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Backdrop label */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
        <span className="text-xs font-mono uppercase tracking-widest text-neutral-600 mb-3">
          {'// Zero Gravity'}
        </span>
        <p className="text-5xl sm:text-7xl md:text-9xl font-bold tracking-tight text-white/[0.04] uppercase">
          All Work
        </p>
        <p className="mt-4 text-xs sm:text-sm font-mono text-neutral-500">
          Grab, throw, click to open
        </p>
      </div>

      {projects.map((project, i) => {
        const { href, isExternal } = linkFor(project);
        return (
          <a
            key={project.slug}
            ref={(el) => { cardRefs.current[i] = el; }}
            href={href}
            target={isExternal ? '_blank' : '_self'}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            draggable={false}
            data-cursor="DRAG / OPEN ↗"
            onPointerDown={onPointerDown(i)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onClick={(e) => { if (drag.current?.moved) e.preventDefault(); }}
            className="group absolute left-0 top-0 w-[150px] sm:w-[220px] rounded-xl border border-white/10 bg-neutral-900 p-2.5 sm:p-3 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.9)] cursor-grab active:cursor-grabbing hover:border-white/30 transition-colors will-change-transform"
            style={{ transform: 'scale(0)' }}
          >
            <div className="relative aspect-[16/10] rounded-md overflow-hidden border border-white/10 bg-[#0A0A0C]">
              {project.showcaseImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={project.showcaseImage}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none"
                />
              ) : (
                <div className={`absolute inset-0 bg-gradient-to-br ${project.heroGradient}`} />
              )}
            </div>
            <div className="mt-2.5 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold text-white truncate group-hover:text-[#FF5C5C] transition-colors">
                  {project.title}
                </h3>
                <p className="text-[10px] font-mono text-neutral-500 truncate">{project.category}</p>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-neutral-500 group-hover:text-[#F12020] transition-colors" />
            </div>
          </a>
        );
      })}

      <button
        type="button"
        onClick={onClose}
        aria-label="Close all work"
        data-cursor="CLOSE"
        className="absolute top-5 right-5 z-[100] inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-black font-semibold text-sm hover:bg-neutral-200 transition-colors shadow-xl"
      >
        <X className="w-4 h-4" />
        <span>Close</span>
      </button>
    </motion.div>
  );
}
