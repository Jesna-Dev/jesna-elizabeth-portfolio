'use client';

import React, { RefObject, useEffect, useRef, useState } from 'react';
import { animate, AnimationPlaybackControls, motion, useInView, useMotionValue } from 'framer-motion';
import { Bot, Play, RotateCcw, Square } from 'lucide-react';

/**
 * Decorative "agents" that build a grid of cards: labelled cursors that each
 * drag a selection box over an empty slot, where the card then appears. With
 * nothing left to build on screen, they wander over finished cards.
 *
 * Cards are the <BuildSlot>s inside the area.
 */

interface AgentDef {
  name: string;
  color: string;
  /** Where it flies in from, as fractions of the area's width and the screen's height. */
  from: [number, number];
  /** Also shown on phones, where there is less room. */
  phone?: boolean;
  /** What it does on finished cards: a label, and a box as fractions of the card (x, y, w, h). */
  touchUps: { label: string; box: [number, number, number, number] }[];
}

const AGENTS: AgentDef[] = [
  {
    name: 'Layout', color: '#FF6B6B', from: [0, 0.2], phone: true,
    touchUps: [
      { label: 'Aligning grid', box: [0.03, 0.04, 0.94, 0.92] },
      { label: 'Spacing', box: [0.05, 0.4, 0.9, 0.45] },
    ],
  },
  {
    name: 'Type', color: '#7CC4FF', from: [0.5, 0], phone: true,
    touchUps: [
      { label: 'Kerning title', box: [0.04, 0.36, 0.75, 0.13] },
      { label: 'Line height', box: [0.04, 0.49, 0.92, 0.14] },
    ],
  },
  {
    name: 'Motion', color: '#C49BFF', from: [1, 0.3], phone: true,
    touchUps: [
      { label: 'Easing hover', box: [0.25, 0.2, 0.5, 0.5] },
      { label: 'Adding motion', box: [0.03, 0.04, 0.94, 0.92] },
    ],
  },
  {
    name: 'Color', color: '#6EE7A8', from: [0, 0.8],
    touchUps: [
      { label: 'Tuning glow', box: [0.22, 0.15, 0.56, 0.65] },
      { label: 'Checking contrast', box: [0.04, 0.49, 0.92, 0.14] },
    ],
  },
  {
    name: 'Copy', color: '#FFD166', from: [0.5, 1],
    touchUps: [
      { label: 'Proofreading', box: [0.04, 0.49, 0.92, 0.14] },
      { label: 'Writing tags', box: [0.45, 0.04, 0.5, 0.14] },
    ],
  },
  {
    name: 'Code', color: '#FF9F5A', from: [1, 0.9],
    touchUps: [
      { label: 'Wiring link', box: [0.5, 0.83, 0.46, 0.13] },
      { label: 'Running tests', box: [0.04, 0.83, 0.5, 0.13] },
    ],
  },
];

const EASE = [0.45, 0, 0.15, 1] as const;
const DRAG_S = 0.7;
const NAV_H = 90; // px covered by the floating navbar
/** A card on screen this long shows up even if no agent has got to it. */
const PATIENCE_MS = 3500;

/** A card's place in the grid: a faint outline until it is built. */
export function BuildSlot({
  id,
  title,
  built,
  onBuild,
  children,
}: {
  id: string;
  title: string;
  built: boolean;
  onBuild: (id: string) => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });

  useEffect(() => {
    if (built || !inView) return;
    const timer = setTimeout(() => onBuild(id), PATIENCE_MS);
    return () => clearTimeout(timer);
  }, [built, inView, id, onBuild]);

  return (
    <div ref={ref} data-slot={id} data-title={title} data-built={built} className="relative">
      <div
        aria-hidden
        className={`absolute inset-0 rounded-2xl border border-dashed border-white/15 transition-opacity duration-500 ${built ? 'opacity-0' : ''}`}
      />
      {/* Uncovered from the top left, in step with the agent's drag */}
      <motion.div
        initial={false}
        animate={
          built
            ? { clipPath: 'inset(0% 0% 0% 0%)', transitionEnd: { clipPath: 'none' } }
            : { clipPath: 'inset(0% 100% 100% 0%)' }
        }
        transition={{ duration: built ? DRAG_S : 0, ease: EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export default function BuildAgents({
  areaRef,
  onBuild,
}: {
  areaRef: RefObject<HTMLElement | null>;
  onBuild: (id: string) => void;
}) {
  // Cards being worked on, so two agents never pick the same one.
  const claimed = useRef(new Set<string>());
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-30">
      {AGENTS.map((agent, i) => (
        <Agent key={agent.name} agent={agent} order={i} areaRef={areaRef} claimed={claimed} onBuild={onBuild} />
      ))}
    </div>
  );
}

function Agent({
  agent,
  order,
  areaRef,
  claimed,
  onBuild,
}: {
  agent: AgentDef;
  order: number;
  areaRef: RefObject<HTMLElement | null>;
  claimed: RefObject<Set<string>>;
  onBuild: (id: string) => void;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const opacity = useMotionValue(0);
  const boxX = useMotionValue(0);
  const boxY = useMotionValue(0);
  const boxW = useMotionValue(0);
  const boxH = useMotionValue(0);
  const boxOpacity = useMotionValue(0);
  const [label, setLabel] = useState(agent.name);
  const [labelLeft, setLabelLeft] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const claims = claimed.current;
    let cancelled = false;
    let claim: string | null = null;
    const running = new Set<AnimationPlaybackControls>();
    const timers = new Set<ReturnType<typeof setTimeout>>();

    const play = async (...controls: AnimationPlaybackControls[]) => {
      controls.forEach((c) => running.add(c));
      await Promise.all(controls);
      controls.forEach((c) => running.delete(c));
    };
    const wait = (seconds: number) =>
      new Promise<void>((resolve) => {
        const timer = setTimeout(() => {
          timers.delete(timer);
          resolve();
        }, seconds * 1000);
        timers.add(timer);
      });
    const release = () => {
      if (claim) claims.delete(claim);
      claim = null;
    };

    /** A free card on screen: the first unbuilt one, or else a finished one to touch up. */
    const pickCard = (area: HTMLElement, turn: number) => {
      const free = [...area.querySelectorAll<HTMLElement>('[data-slot]')].filter((el) => {
        const r = el.getBoundingClientRect();
        const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, NAV_H);
        return visible > r.height * 0.3 && !claims.has(el.dataset.slot!);
      });
      const unbuilt = free.find((el) => el.dataset.built === 'false');
      return unbuilt ?? free[(turn * 2 + order) % Math.max(1, free.length)];
    };

    const run = async () => {
      const area = areaRef.current;
      // Agents hidden by CSS (phones) sit this out.
      if (!area || !rootRef.current?.offsetParent) return;
      const start = area.getBoundingClientRect();
      x.set(start.width * agent.from[0]);
      y.set(window.innerHeight * agent.from[1] - start.top);
      await wait(0.15 + order * 0.2);

      for (let turn = 0; !cancelled; turn++) {
        const card = pickCard(area, turn);
        if (!card) {
          await wait(0.4);
          continue;
        }
        claim = card.dataset.slot!;
        claims.add(claim);
        const building = card.dataset.built === 'false';
        const touchUp = agent.touchUps[turn % agent.touchUps.length];
        const [fx, fy, fw, fh] = building ? [0, 0, 1, 1] : touchUp.box;
        const a = area.getBoundingClientRect();
        const r = card.getBoundingClientRect();
        const left = r.left - a.left + r.width * fx;
        const top = r.top - a.top + r.height * fy;
        const width = r.width * fw;
        const height = r.height * fh;

        opacity.set(1);
        setLabelLeft(false);
        const move = { duration: building ? 0.7 : 1.2, ease: EASE };
        await play(animate(x, left, move), animate(y, top, move));
        if (cancelled) return;

        // Drag the box open from its top-left corner.
        setLabel(building ? `Building ${card.dataset.title}` : touchUp.label);
        // Near the right edge the label flips over, so it stays on screen.
        setLabelLeft(left + width > a.width - 190);
        if (building) onBuild(claim);
        boxX.set(left);
        boxY.set(top);
        boxW.set(0);
        boxH.set(0);
        boxOpacity.set(1);
        const drag = { duration: DRAG_S, ease: EASE };
        await play(
          animate(x, left + width, drag),
          animate(y, top + height, drag),
          animate(boxW, width, drag),
          animate(boxH, height, drag),
        );
        await wait(building ? 0.4 : 0.9);
        if (cancelled) return;
        await play(animate(boxOpacity, 0, { duration: 0.25 }));
        if (cancelled) return;
        release();
        setLabel(agent.name);
        if (!building) await wait(0.6 + ((turn * 7 + order * 3) % 5) * 0.4);
      }
    };
    void run();

    return () => {
      cancelled = true;
      release();
      running.forEach((c) => c.stop());
      timers.forEach(clearTimeout);
    };
  }, [agent, order, areaRef, claimed, onBuild, x, y, opacity, boxX, boxY, boxW, boxH, boxOpacity]);

  return (
    <div ref={rootRef} className={`absolute inset-0 ${agent.phone ? '' : 'hidden md:block'}`}>
      <motion.div
        style={{ x: boxX, y: boxY, width: boxW, height: boxH, opacity: boxOpacity, borderColor: agent.color }}
        className="absolute left-0 top-0 border"
      >
        {['-left-1 -top-1', '-right-1 -top-1', '-left-1 -bottom-1', '-right-1 -bottom-1'].map((corner) => (
          <span
            key={corner}
            className={`absolute w-[7px] h-[7px] bg-neutral-950 border ${corner}`}
            style={{ borderColor: agent.color }}
          />
        ))}
      </motion.div>
      <motion.div data-agent={agent.name} style={{ x, y, opacity }} className="absolute left-0 top-0">
        <svg width="16" height="18" viewBox="0 0 16 18" className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
          <path d="M1 1 L14.5 8.5 L8.2 10.2 L5 16.5 Z" fill={agent.color} stroke="#0a0a0a" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
        <span
          className={`absolute top-4 inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-mono font-medium leading-none text-neutral-950 whitespace-nowrap shadow-lg ${
            labelLeft ? 'right-3.5' : 'left-3.5'
          }`}
          style={{ backgroundColor: agent.color }}
        >
          <Bot className="w-3 h-3" />
          {label}
        </span>
      </motion.div>
    </div>
  );
}

/** Lets visitors stop the agents or watch the build again. */
export function AgentControls({
  running,
  onToggle,
  onRebuild,
}: {
  running: boolean;
  onToggle: () => void;
  onRebuild: () => void;
}) {
  const button =
    'inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-white hover:bg-white/15 transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-white';
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-neutral-900/80 p-1 pl-3 text-[10px] font-mono uppercase tracking-widest text-neutral-400">
      <span className="inline-flex items-center gap-2 mr-1">
        <span className={`w-1.5 h-1.5 rounded-full ${running ? 'bg-emerald-400 animate-pulse' : 'bg-neutral-500'}`} />
        Agents {running ? 'on' : 'off'}
      </span>
      <button type="button" onClick={onToggle} className={button}>
        {running ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
        {running ? 'Stop' : 'Start'}
      </button>
      <button type="button" onClick={onRebuild} className={button}>
        <RotateCcw className="w-3 h-3" />
        Rebuild
      </button>
    </div>
  );
}
