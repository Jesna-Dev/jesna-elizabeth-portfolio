'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Globe, LayoutGrid } from 'lucide-react';
import type { ShowcaseProject } from '@/data/projects';

/**
 * Selected Work hero: project cards on a slowly turning globe around a centred
 * headline. Moving the mouse steers the spin; dragging (touch or mouse) spins it
 * by hand. Cards always face the viewer, and shrink, fade and blur as they turn
 * to the back, passing behind the headline. Positions are written straight to
 * the DOM each frame, so React never re-renders while it turns.
 *
 * A button flies the cards off the globe into a grid of tiles, and back.
 */

/** Card shapes on the globe (width / height), by project order. Index 2 is Botaniq, kept square. */
const ASPECTS = [4 / 3, 1, 1, 4 / 5, 4 / 3, 1, 4 / 5, 4 / 3, 1, 4 / 5, 4 / 3, 1, 4 / 5, 4 / 3];

const AUTO_SPIN = 0.18; // rad/s when left alone
const STEER = 1.6; // rad/s at the very edge of the section
const HOVER_DAMP = 0.15; // spin multiplier while a card is hovered
const ENTRY_MS = 1400;
const MORPH_MS = 1300; // globe to tiles, or back
const STAGGER = 0.35; // share of the morph spent setting cards off one after another

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Tile grid for `n` cards, starting `top` px down. An unfilled last row is centred. */
function tileGrid(n: number, stageW: number, top: number) {
  const cols = stageW < 640 ? 2 : stageW < 1024 ? 3 : 4;
  const gap = stageW < 640 ? 14 : 24;
  const gridW = Math.min(stageW - 48, 1184);
  const w = (gridW - gap * (cols - 1)) / cols;
  const h = w * 0.75;
  const pitchY = h + 72; // room for the title under each tile
  const rows = Math.ceil(n / cols);
  const at = (i: number) => {
    const row = Math.floor(i / cols);
    const inRow = row === rows - 1 ? n - row * cols : cols;
    const rowW = inRow * w + (inRow - 1) * gap;
    return {
      x: (stageW - rowW) / 2 + (i % cols) * (w + gap) + w / 2,
      y: top + row * pitchY + h / 2,
    };
  };
  return { w, h, at, height: top + rows * pitchY };
}

interface Props {
  projects: ShowcaseProject[];
  linkFor: (p: ShowcaseProject) => { href: string; isExternal: boolean };
  action?: React.ReactNode; // a link shown beside the list button
  children: React.ReactNode; // the headline block in the middle
}

export default function WorkCloud({ projects, linkFor, action, children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const frameRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const headRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const [tiled, setTiled] = useState(false);
  const tiledRef = useRef(false);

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
    let velY = reduced ? 0 : AUTO_SPIN;
    let velX = 0;
    let shownAt = 0;
    let morph = tiledRef.current ? 1 : 0; // 0 = globe, 1 = tiles
    let last = performance.now();
    let raf = 0;

    function step(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const inp = input.current;

      // Where the spin wants to go: steered by the mouse, or a slow idle turn.
      let targetY = reduced ? 0 : AUTO_SPIN;
      let targetX = 0;
      if (!reduced && !tiledRef.current && (inp.mouseX || inp.mouseY)) {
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
      const goal = tiledRef.current ? 1 : 0;
      const stride = reduced ? 1 : (dt * 1000) / MORPH_MS;
      morph = goal > morph ? Math.min(goal, morph + stride) : Math.max(goal, morph - stride);
      const spread = easeInOut(morph);

      // Matches the height set in CSS; the stage only grows for the tiles.
      const stageH = w < 640 ? 640 : w < 768 ? 720 : Math.max(620, Math.min(window.innerHeight - 120, 820));
      const headH = headRef.current?.offsetHeight ?? 0;
      const buttonH = buttonRef.current?.offsetHeight ?? 0;
      const h = stageH - buttonH - 16; // the globe's share, above the button row
      const grid = tileGrid(n, w, headH + buttonH + 72);
      container!.style.height = morph > 0 ? `${lerp(stageH, grid.height, spread)}px` : '';
      const headY = lerp((h - headH) / 2, 0, spread);
      if (headRef.current) headRef.current.style.transform = `translateY(${headY}px)`;
      // The button row sits under the globe, then moves up under the headline.
      const buttonY = lerp(stageH - buttonH, headH + 24, spread);
      if (buttonRef.current) buttonRef.current.style.transform = `translateY(${buttonY}px)`;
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

        // Blend this card's place on the globe with its tile.
        const m = easeInOut(clamp01(morph * (1 + STAGGER) - (i / n) * STAGGER));
        const tile = grid.at(i);
        const baseW = w < 640 ? 112 : w < 768 ? 160 : 200;
        const frame = frameRefs.current[i];
        if (frame) {
          frame.style.width = `${lerp(baseW, grid.w, m)}px`;
          frame.style.height = `${lerp(baseW / ASPECTS[i % ASPECTS.length], grid.h, m)}px`;
        }
        const blur = lerp(Math.max(0, (0.45 - d) * 10), 0, m);

        slot.style.transform = `translate3d(${lerp(X, tile.x, m)}px, ${lerp(Y, tile.y, m)}px, 0) translate(-50%, -50%) scale(${lerp(scale, 1, m)})`;
        slot.style.zIndex = String(m > 0.5 || z2 > 0.1 ? 30 + Math.round(d * 20) : Math.round(d * 19));
        card.style.opacity = String(lerp((0.25 + d * 0.75) * grow, 1, m));
        card.style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : 'none';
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

  const toggle = () => {
    tiledRef.current = !tiled;
    setTiled(!tiled);
  };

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
      className="relative isolate w-full h-[640px] sm:h-[720px] md:h-[clamp(620px,calc(100vh-120px),820px)] touch-pan-y select-none"
      onPointerMove={onPointerMove}
      onPointerDown={(e) => {
        const inp = input.current;
        inp.dragMoved = false;
        if (tiled) return;
        inp.dragging = true;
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
            className="absolute left-0 top-0 will-change-transform"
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
                ref={(el) => { frameRefs.current[i] = el; }}
                className="relative block rounded-xl overflow-hidden bg-neutral-900 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)]"
                style={{ width: 200, height: 200 / ASPECTS[i % ASPECTS.length] }}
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
              {/* Name under the card: on hover on the globe, always on a tile */}
              <span
                className={`absolute inset-x-0 top-full mt-2.5 transition-opacity duration-300 ${
                  tiled ? 'opacity-100 delay-700' : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                <span className={`block text-xs md:text-sm font-semibold text-white ${tiled ? 'truncate' : 'whitespace-nowrap'}`}>
                  {project.title}
                </span>
                <span className={`mt-0.5 text-[10px] font-mono text-neutral-400 truncate ${tiled ? 'block' : 'hidden'}`}>
                  {project.category}
                </span>
              </span>
            </a>
          </div>
        );
      })}

      {/* Headline sits between the back and front of the globe, then moves above the tiles */}
      <div
        ref={headRef}
        className="pointer-events-none absolute inset-x-0 top-0 z-[29] flex flex-col items-center text-center px-6"
      >
        {children}
      </div>

      {/* Kept above every card, so a passing one never blocks a click */}
      <div ref={buttonRef} className="pointer-events-none absolute inset-x-0 top-0 z-[60] flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-4">
        <button
          type="button"
          onClick={toggle}
          onMouseEnter={() => { input.current.hovering = true; }}
          onMouseLeave={() => { input.current.hovering = false; }}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white text-black text-sm font-semibold border border-white px-4 sm:px-6 py-3 hover:bg-neutral-200 transition-colors shadow-[0_10px_40px_rgba(0,0,0,0.6)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {tiled ? <Globe className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
          {tiled ? 'Back to globe' : 'List all work'}
        </button>
        {action && <div className="pointer-events-auto">{action}</div>}
      </div>
    </div>
  );
}
