'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { MapPin, Calendar, Download } from 'lucide-react';
import Magnetic from './Magnetic';
import { Reveal, SectionHeading, Spotlight, spotlightHandlers } from './motion';
import { RESUME_URL } from '@/data/social';

export interface ExperienceItem {
  company: string;
  role: string;
  location: string;
  period: string;
  description: string;
  isCurrent?: boolean;
}

const EXPERIENCES: ExperienceItem[] = [
  {
    company: 'Fegno Technologies',
    role: 'UI/UX Designer',
    location: 'Kochi, Kerala',
    period: 'Jan 2026 — Present',
    description:
      "Design wireframes, prototypes and high-fidelity UI for websites, web apps and CRM dashboards. Create marketing and branding visuals aligned with each client's brand, and update website content and service pages through admin CMS platforms.",
    isCurrent: true,
  },
  {
    company: 'Tower Ideas',
    role: 'UI/UX Designer',
    location: 'Dubai, UAE',
    period: 'May 2024 — Dec 2024',
    description:
      'Created web and mobile app interfaces using design systems and interactive prototypes. Improved user flows and usability based on client feedback, and collaborated with developers to ensure designs were implemented accurately.',
  },
  {
    company: 'Global Invisions',
    role: 'Frontend Developer',
    location: 'Kochi, Kerala',
    period: 'Jun 2023 — Mar 2024',
    description:
      'Developed the "Leaders of Change" mobile application for UAE volunteers using React Native. Built reusable, responsive UI components alongside designers and backend developers.',
  },
  {
    company: 'Navalt',
    role: 'Frontend Developer',
    location: 'Kochi, Kerala',
    period: 'Aug 2020 — Jun 2023',
    description:
      'Developed the frontend of a marine Vessel Analytics Platform using HTML, CSS, JavaScript and React. Built responsive dashboards and data visualizations for vessel performance monitoring, and designed user flows that turned complex operational data into clear insights.',
  },
];

export default function Experience() {
  // The timeline line fills in as the list scrolls past.
  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] });
  const lineScale = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="experience" className="w-full py-32 px-6 md:px-12 bg-neutral-950 border-t border-white/10">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/10">
          <SectionHeading eyebrow="// Career Trajectory" lines={['Employment', 'Experience']} />
          <Reveal delay={0.2} className="max-w-md space-y-6">
            <p className="text-neutral-400 text-sm md:text-base font-light">
              UI/UX Designer with 5+ years of combined experience in design and frontend development: nearly 2 years in user-centered UI/UX design and 3+ years as a Frontend Developer. Skilled in user research, wireframing, prototyping, design systems, usability testing and responsive design.
            </p>

            <Magnetic>
              <a
                href={RESUME_URL}
                download
                className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-white text-black font-semibold text-sm hover:bg-neutral-200 transition-colors shadow-xl group"
              >
                <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                <span>Download Resume</span>
              </a>
            </Magnetic>
          </Reveal>
        </div>

        {/* Experience List */}
        <div ref={listRef} className="relative space-y-6 pl-6 md:pl-10">
          {/* Timeline track and its scroll-driven fill */}
          <div aria-hidden className="absolute left-0 top-2 bottom-2 w-px bg-white/10">
            <motion.div
              style={{ scaleY: lineScale }}
              className="absolute inset-0 origin-top bg-gradient-to-b from-[#F12020] via-[#FF5C5C] to-white/40"
            />
          </div>

          {EXPERIENCES.map((exp, idx) => (
            <motion.div
              key={`${exp.company}-${exp.period}`}
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              {...spotlightHandlers}
              className="group p-8 rounded-2xl bg-neutral-900/40 border border-white/10 hover:border-white/30 hover:bg-neutral-900/70 transition-all duration-300 relative"
            >
              {/* Timeline node */}
              <span
                aria-hidden
                className="absolute top-9 -left-6 md:-left-10 -translate-x-1/2 w-3 h-3 rounded-full border-2 border-neutral-950 bg-neutral-600 group-hover:bg-[#F12020] group-hover:scale-125 transition-all duration-300"
                style={exp.isCurrent ? { backgroundColor: '#F12020', boxShadow: '0 0 0 4px rgba(241,32,32,0.2)' } : undefined}
              />
              <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
                <Spotlight />
              </div>
              {/* Active Pill Badge for Current Roles */}
              {exp.isCurrent && (
                <div className="absolute top-6 right-6 flex items-center gap-2 px-3 py-1 rounded-full bg-[#F12020]/10 border border-[#F12020]/30 text-[#F12020] text-xs font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F12020] animate-pulse" />
                  Active Role
                </div>
              )}

              <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Period & Location */}
                <div className="lg:col-span-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono text-neutral-400">
                    <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                    <span>{exp.period}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono text-neutral-500">
                    <MapPin className="w-3.5 h-3.5 text-neutral-600" />
                    <span>{exp.location}</span>
                  </div>
                </div>

                {/* Right Role & Description */}
                <div className="lg:col-span-8 space-y-3">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white group-hover:text-[#FF5C5C] transition-colors">
                      {exp.company}
                    </h3>
                    <span className="text-neutral-500 font-mono text-sm">—</span>
                    <span className="text-base font-semibold text-neutral-300 font-mono">
                      {exp.role}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-neutral-400 font-light leading-relaxed">
                    {exp.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
