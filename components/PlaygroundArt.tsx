'use client';

import React from 'react';
import { motion } from 'framer-motion';
import type { PlaygroundItem } from '@/data/projects';

/**
 * Themed background for each Playground tile, drawn to match what the project
 * is about. A real screenshot (`item.image`) wins when there is one.
 * All SVGs use `slice` so they fill tiles of any shape.
 */
export default function PlaygroundArt({ item }: { item: PlaygroundItem }) {
  const c = item.accentColor;

  if (item.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.image}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-[1.2s] ease-out group-hover:scale-105"
      />
    );
  }

  const art = (() => {
    switch (item.id) {
      case 'leaders-of-change':
        return <Dunes c={c} />;
      case 'sentiment-chat':
        return <ChatBubbles c={c} />;
      case 'msc-vessel-analytics':
        return <OceanRoute c={c} />;
      case 'aramco':
        return <PerformanceChart c={c} />;
      case 'milaha':
        return <Radar c={c} />;
      case 'workora':
        return <Network c={c} />;
      default:
        return null;
    }
  })();

  return (
    <div className="absolute inset-0 transition-transform duration-[1.2s] ease-out group-hover:scale-105">
      {art}
    </div>
  );
}

const svgProps = {
  viewBox: '0 0 800 600',
  preserveAspectRatio: 'xMidYMid slice',
  className: 'absolute inset-0 w-full h-full',
  'aria-hidden': true,
} as const;

/** Leaders of Change: desert dunes under a rising sun (UAE, sustainability). */
function Dunes({ c }: { c: string }) {
  return (
    <svg {...svgProps}>
      <defs>
        <linearGradient id="dn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a0505" />
          <stop offset="1" stopColor="#3a0b08" />
        </linearGradient>
        <radialGradient id="dn-sun">
          <stop offset="0" stopColor="#ffb38a" />
          <stop offset="0.5" stopColor={c} />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill="url(#dn-sky)" />
      <motion.circle
        cx="520" r="170" fill="url(#dn-sun)"
        initial={{ cy: 330 }} animate={{ cy: [330, 300, 330] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />
      <path d="M0 380 C160 320 300 360 420 330 S680 280 800 320 V600 H0Z" fill="#6b1410" />
      <path d="M0 440 C140 400 280 460 430 420 S690 380 800 410 V600 H0Z" fill="#4a0d0a" />
      <path d="M0 510 C180 470 330 520 480 490 S700 470 800 500 V600 H0Z" fill="#2a0706" />
    </svg>
  );
}

/** Sentiment Chat: a conversation drifting upward, each bubble tagged with a mood colour. */
function ChatBubbles({ c }: { c: string }) {
  const bubbles = [
    { x: 80, y: 90, w: 300, me: false, mood: '#22c55e' },
    { x: 420, y: 180, w: 260, me: true, mood: '#facc15' },
    { x: 80, y: 270, w: 340, me: false, mood: '#f97316' },
    { x: 380, y: 360, w: 300, me: true, mood: '#22c55e' },
    { x: 80, y: 450, w: 240, me: false, mood: '#ef4444' },
  ];
  return (
    <svg {...svgProps}>
      <rect width="800" height="600" fill="#120a24" />
      <circle cx="650" cy="80" r="260" fill={c} opacity="0.35" />
      <motion.g animate={{ y: [0, -24, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}>
        {bubbles.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={b.y} width={b.w} height="62" rx="31" fill={b.me ? c : '#ffffff'} opacity={b.me ? 0.9 : 0.12} />
            <rect x={b.x + 28} y={b.y + 22} width={b.w * 0.55} height="8" rx="4" fill="#ffffff" opacity="0.55" />
            <rect x={b.x + 28} y={b.y + 36} width={b.w * 0.35} height="8" rx="4" fill="#ffffff" opacity="0.3" />
            <circle cx={b.me ? b.x - 18 : b.x + b.w + 18} cy={b.y + 31} r="8" fill={b.mood} />
          </g>
        ))}
      </motion.g>
    </svg>
  );
}

/** MSC: open ocean with a dashed voyage route between ports. */
function OceanRoute({ c }: { c: string }) {
  return (
    <svg {...svgProps}>
      <defs>
        <linearGradient id="oc-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#020b1f" />
          <stop offset="1" stopColor={c} />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#oc-bg)" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.path
          key={i}
          d={`M-100 ${300 + i * 50} Q 100 ${280 + i * 50} 300 ${300 + i * 50} T 700 ${300 + i * 50} T 1100 ${300 + i * 50}`}
          fill="none" stroke="#ffffff" strokeOpacity={0.06 + i * 0.03} strokeWidth="2"
          animate={{ x: [0, -200] }}
          transition={{ duration: 9 + i, repeat: Infinity, ease: 'linear' }}
        />
      ))}
      <path d="M120 180 C 260 80, 420 260, 560 150 S 700 120, 720 110" fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="3" strokeDasharray="10 12" />
      <circle cx="120" cy="180" r="9" fill="#ffffff" />
      <circle cx="720" cy="110" r="9" fill="#ffffff" />
      <motion.circle
        r="7" fill="#38bdf8"
        animate={{ cx: [120, 300, 460, 600, 720], cy: [180, 140, 190, 140, 110] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

/** Aramco: a fuel-efficiency line chart over consumption bars. */
function PerformanceChart({ c }: { c: string }) {
  const bars = [140, 220, 180, 260, 200, 300, 240, 330, 280, 360];
  return (
    <svg {...svgProps}>
      <rect width="800" height="600" fill="#03140b" />
      {[120, 220, 320, 420, 520].map((y) => (
        <line key={y} x1="0" x2="800" y1={y} y2={y} stroke="#ffffff" strokeOpacity="0.06" />
      ))}
      {bars.map((h, i) => (
        <motion.rect
          key={i} x={40 + i * 76} width="44" rx="8" fill={c} opacity="0.55"
          initial={{ y: 560, height: 0 }}
          animate={{ y: 560 - h, height: h }}
          transition={{ duration: 1.2, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}
      <motion.path
        d="M20 420 L 120 380 L 200 400 L 290 300 L 380 330 L 470 230 L 560 260 L 650 160 L 740 180 L 800 120"
        fill="none" stroke="#a3e635" strokeWidth="4" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 2, ease: 'easeOut' }}
      />
    </svg>
  );
}

/** Milaha: a radar sweep over a grid of vessels. */
function Radar({ c }: { c: string }) {
  const ships = [
    [260, 220], [470, 180], [540, 360], [330, 400], [620, 260], [200, 340],
  ];
  return (
    <svg {...svgProps}>
      <rect width="800" height="600" fill="#021417" />
      {Array.from({ length: 11 }, (_, i) => (
        <line key={`v${i}`} x1={i * 80} x2={i * 80} y1="0" y2="600" stroke="#ffffff" strokeOpacity="0.04" />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <line key={`h${i}`} y1={i * 80} y2={i * 80} x1="0" x2="800" stroke="#ffffff" strokeOpacity="0.04" />
      ))}
      {[80, 160, 240, 320].map((r) => (
        <circle key={r} cx="400" cy="300" r={r} fill="none" stroke={c} strokeOpacity="0.5" strokeWidth="1.5" />
      ))}
      <motion.g animate={{ rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}>
        {/* Invisible full circle so the group rotates around the radar's centre */}
        <circle cx="400" cy="300" r="320" fill="none" />
        <path d="M400 300 L 400 -20 A 320 320 0 0 1 626 74 Z" fill={c} opacity="0.35" />
      </motion.g>
      {ships.map(([x, y], i) => (
        <motion.circle
          key={i} cx={x} cy={y} r="6" fill="#5eead4"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.4 }}
        />
      ))}
    </svg>
  );
}

/** Workora: customers matched to skilled workers across a network. */
function Network({ c }: { c: string }) {
  const nodes = [
    [140, 140], [320, 100], [520, 160], [680, 120], [220, 300], [420, 300], [620, 320], [160, 470], [380, 480], [600, 470],
  ];
  const links = [[0, 4], [1, 4], [1, 5], [2, 5], [3, 6], [2, 6], [4, 7], [5, 8], [6, 9], [5, 9], [4, 8]];
  return (
    <svg {...svgProps}>
      <rect width="800" height="600" fill="#1a1204" />
      <circle cx="420" cy="300" r="280" fill={c} opacity="0.18" />
      {links.map(([a, b], i) => (
        <motion.line
          key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]}
          stroke={c} strokeWidth="2" strokeDasharray="6 8"
          animate={{ strokeDashoffset: [0, -28] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
          opacity="0.7"
        />
      ))}
      {nodes.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="26" fill={i === 4 || i === 5 || i === 6 ? c : '#2b2110'} stroke={c} strokeWidth="2" />
          <circle cx={x} cy={y - 6} r="7" fill="#ffffff" opacity="0.85" />
          <path d={`M${x - 12} ${y + 14} a 12 10 0 0 1 24 0`} fill="#ffffff" opacity="0.85" />
        </g>
      ))}
    </svg>
  );
}
