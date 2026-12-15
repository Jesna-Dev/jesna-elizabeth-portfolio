'use client';

import React, { useEffect, useRef } from 'react';
import type { ShowcaseProject } from '@/data/projects';

/**
 * Selected Work hero: project cards on a slowly turning globe around a centred
 * headline. Moving the mouse steers the spin; dragging (touch or mouse) spins it
 * by hand. Cards always face the viewer, and shrink, fade and blur as they turn
 * to the back, passing behind the headline. Positions are written straight to
 * the DOM each frame, so React never re-renders while it turns.
 */

/** Card shapes, by project order. Index 2 is Botaniq, kept square. */
const ASPECTS = ['4/3', '1/1', '1/1', '4/5', '4/3', '1/1', '4/5', '4/3', '1/1', '4/5', '4/3', '1/1', '4/5', '4/3'];

const AUTO_SPIN = 0.18; // rad/s when left alone
const STEER = 1.6; // rad/s at the very edge of the section
const HOVER_DAMP = 0.15; // spin multiplier while a card is hovered
const ENTRY_MS = 1400;

interface Props {
  projects: ShowcaseProject[];
  linkFor: (p: ShowcaseProject) => { href: string; isExternal: boolean };
  children: React.ReactNode; // the headline block in the middle
}

export default function WorkCloud({ projects, linkFor, children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  // Shared between the event handlers and the animation loop.
  const input = useRef({
    mouseX: 0, // -0.5 … 0.5 across the section, 0 when the mouse is away
    mouseY: 0,
    hovering: false,
    dragging: false,
    lastX: 0,
    lastY: 0,
    dragVX: 0,
    dragVY: 0,
    dragMoved: false,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = projects.length;

    // Even spread over a sphere (Fibonacci lattice).
    const golden = Math.PI * (3 - Math.sqrt(5));
    const points = projects.map((_, i) => {
      const y = 1 - ((i + 0.5) / n) * 2;
      const r = Math.sqrt(1 - y * y);
      return { x: Math.cos(i * golden) * r, y, z: Math.sin(i * golden) * r };
    });

    let rotY = 0.4;
    let rotX = -0.15;
    let velY = AUTO_SPIN;
    let velX = 0;
    let shownAt = 0;
    let last = performance.now();
    let raf = 0;

    function step(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const inp = input.current;

      // Where the spin wants to go: steered by the mouse, or a slow idle turn.
      let targetY = reduced ? 0 : AUTO_SPIN;
      let targetX = 0;
      if (!reduced && (inp.mouseX || inp.mouseY)) {
        targetY = inp.mouseX * 2 * STEER;
        targetX = -inp.mouseY * 2 * STEER * 0.6;
      }
      if (inp.hovering) {
        targetY *= HOVER_DAMP;
        targetX *= HOVER_DAMP;
      }

      if (inp.dragging) {
        velY = inp.dragVY;
        velX = inp.dragVX;
        inp.dragVX *= 0.8;
        inp.dragVY *= 0.8;
      } else {
        const ease = 1 - Math.pow(0.04, dt); // smooth approach to the target spin
        velY += (targetY - velY) * ease;
        velX += (targetX - velX) * ease;
      }
      rotY += velY * dt;
      rotX = Math.max(-0.9, Math.min(0.9, rotX + velX * dt));

      const w = container!.clientWidth;
      const h = container!.clientHeight;
      const rx = w * (w < 640 ? 0.4 : 0.36);
      const ry = h * 0.38;
      const t = Math.min(1, (now - shownAt) / ENTRY_MS);
      const grow = 1 - Math.pow(1 - t, 3); // ease-out: the globe opens from the centre

      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const cx = Math.cos(rotX), sx = Math.sin(rotX);

      points.forEach((p, i) => {
        const slot = slotRefs.current[i];
        const card = cardRefs.current[i];
        if (!slot || !card) return;
        const x1 = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx; // 1 = facing the viewer

        const d = (z2 + 1) / 2; // 0 back … 1 front
        const scale = (0.5 + d * 0.6) * (0.3 + grow * 0.7);
        const persp = 0.8 + d * 0.2;
        const X = w / 2 + x1 * rx * persp * grow;
        const Y = h / 2 + y2 * ry * persp * grow;

        slot.style.transform = `translate3d(${X}px, ${Y}px, 0) translate(-50%, -50%) scale(${scale})`;
        slot.style.zIndex = String(z2 > 0.1 ? 30 + Math.round(d * 20) : Math.round(d * 19));
        card.style.opacity = String((0.25 + d * 0.75) * grow);
        card.style.filter = d < 0.45 ? `blur(${((0.45 - d) * 10).toFixed(1)}px)` : 'none';
      });

      raf = requestAnimationFrame(step);
    }

    // Only animate while the section is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting) return;
      if (!shownAt) shownAt = performance.now();
      last = performance.now();
      raf = requestAnimationFrame(step);
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [projects]);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const inp = input.current;
    const r = e.currentTarget.getBoundingClientRect();
    if (inp.dragging) {
      const dx = e.clientX - inp.lastX;
      const dy = e.clientY - inp.lastY;
      if (Math.abs(dx) + Math.abs(dy) > 3) inp.dragMoved = true;
      inp.dragVY = (dx / r.width) * 40;
      inp.dragVX = (-dy / r.height) * 30;
      inp.lastX = e.clientX;
      inp.lastY = e.clientY;
      return;
    }
    if (e.pointerType === 'mouse') {
      inp.mouseX = (e.clientX - r.left) / r.width - 0.5;
      inp.mouseY = (e.clientY - r.top) / r.height - 0.5;
    }
  };

  const endDrag = () => {
    input.current.dragging = false;
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[640px] sm:h-[720px] md:h-[min(90vh,820px)] touch-pan-y select-none"
      onPointerMove={onPointerMove}
      onPointerDown={(e) => {
        const inp = input.current;
        inp.dragging = true;
        inp.dragMoved = false;
        inp.lastX = e.clientX;
        inp.lastY = e.clientY;
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={() => {
        const inp = input.current;
        inp.dragging = false;
        inp.mouseX = 0;
        inp.mouseY = 0;
      }}
    >
      {projects.map((project, i) => {
        const link = linkFor(project);
        return (
          <div
            key={project.slug}
            ref={(el) => { slotRefs.current[i] = el; }}
            className="absolute left-0 top-0 w-[92px] sm:w-[130px] md:w-[160px] will-change-transform"
            style={{ transform: 'scale(0)' }}
          >
            <a
              ref={(el) => { cardRefs.current[i] = el; }}
              href={link.href}
              target={link.isExternal ? '_blank' : '_self'}
              rel={link.isExternal ? 'noopener noreferrer' : undefined}
              aria-label={project.title}
              data-cursor="VIEW ↗"
              draggable={false}
              onMouseEnter={() => { input.current.hovering = true; }}
              onMouseLeave={() => { input.current.hovering = false; }}
              onClick={(e) => { if (input.current.dragMoved) e.preventDefault(); }}
              className="group relative block transition-transform duration-500 hover:!opacity-100 hover:![filter:none] hover:scale-[1.06]"
              style={{ opacity: 0 }}
            >
              <span
                className="relative block rounded-xl overflow-hidden bg-neutral-900 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)]"
                style={{ aspectRatio: ASPECTS[i % ASPECTS.length] }}
              >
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
                  <span className={`absolute inset-0 bg-gradient-to-br ${project.heroGradient}`} />
                )}
              </span>
              {/* Small caption under the card on hover */}
              <span className="absolute left-0 top-full mt-2 text-[10px] font-mono uppercase tracking-widest text-neutral-400 whitespace-nowrap opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                {project.title}
              </span>
            </a>
          </div>
        );
      })}

      {/* Headline sits between the back and front of the globe */}
      <div className="pointer-events-none absolute inset-0 z-[29] flex flex-col items-center justify-center text-center px-6">
        {children}
      </div>
    </div>
  );
}
