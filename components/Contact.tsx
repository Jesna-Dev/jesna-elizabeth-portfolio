'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Mail } from 'lucide-react';
import Magnetic from './Magnetic';
import { Reveal, SectionHeading } from './motion';
import { SOCIAL_LINKS, EMAIL } from '@/data/social';

export default function Contact() {
  return (
    <section id="contact" className="relative w-full py-32 px-6 md:px-12 bg-neutral-950 border-t border-white/10 overflow-hidden">
      {/* Slowly drifting glow orbs */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <motion.div
          className="absolute -top-32 right-[8%] w-[420px] h-[420px] rounded-full bg-[#F12020]/15 blur-[120px]"
          animate={{ x: [0, -60, 30, 0], y: [0, 40, -20, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-0 left-[15%] w-[360px] h-[360px] rounded-full bg-white/[0.05] blur-[100px]"
          animate={{ x: [0, 50, -30, 0], y: [0, -30, 20, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto flex flex-col justify-between items-start space-y-16">
        <SectionHeading
          eyebrow="// Start a Conversation"
          className="text-4xl sm:text-6xl md:text-8xl"
          lines={[
            'Have an idea?',
            <span key="cta" className="text-neutral-500 hover:text-white transition-colors duration-500">
              Let&apos;s make it happen.
            </span>,
          ]}
        />

        {/* CTA Actions Bar */}
        <Reveal delay={0.3} className="flex flex-wrap items-center gap-4">
          <Magnetic>
            <a
              href={`mailto:${EMAIL}`}
              className="relative inline-flex items-center gap-3 px-8 py-5 rounded-full bg-white text-black font-semibold text-lg hover:bg-neutral-200 transition-colors shadow-[0_0_60px_-10px_rgba(241,32,32,0.6)] hover:shadow-[0_0_80px_-5px_rgba(241,32,32,0.8)] group"
            >
              <Mail className="w-5 h-5 text-black" />
              <span>Start a conversation</span>
              <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </a>
          </Magnetic>

          {SOCIAL_LINKS.filter((social) => social.id !== 'email').map((social) => (
            <Magnetic key={social.id}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-6 py-5 rounded-full bg-white/5 border border-white/15 text-white font-medium hover:bg-white/10 transition-colors"
              >
                <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">
                  {social.glyph}
                </span>
                <span>{social.label}</span>
              </a>
            </Magnetic>
          ))}
        </Reveal>

        {/* Status Line */}
        <Reveal delay={0.45} className="w-full">
        <div className="pt-8 border-t border-white/10 w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono text-neutral-400 uppercase tracking-widest">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#F12020] animate-pulse" />
            Available for freelance & full-time opportunities
          </span>
          <a href={`mailto:${EMAIL}`} className="hover:text-white transition-colors">
            Primary Email: {EMAIL}
          </a>
        </div>
        </Reveal>
      </div>
    </section>
  );
}
