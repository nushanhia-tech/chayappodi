"use client";

import { motion } from "framer-motion";

const STEAM_PATHS = [
  { left: "12%", delay: 0, duration: 7, size: 70 },
  { left: "26%", delay: 1.5, duration: 8.5, size: 90 },
  { left: "42%", delay: 0.8, duration: 6.8, size: 65 },
  { left: "58%", delay: 2.2, duration: 9, size: 100 },
  { left: "74%", delay: 1.1, duration: 7.4, size: 80 },
  { left: "88%", delay: 2.8, duration: 8.2, size: 75 },
];

const LEAF_PARTICLES = [
  { left: "8%", top: "22%", delay: 0, duration: 10 },
  { left: "22%", top: "68%", delay: 1.4, duration: 12 },
  { left: "48%", top: "18%", delay: 2.1, duration: 11 },
  { left: "67%", top: "74%", delay: 0.6, duration: 9.5 },
  { left: "84%", top: "30%", delay: 1.9, duration: 13 },
  { left: "92%", top: "60%", delay: 3.1, duration: 10.5 },
];

export function TeaParticles() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Rising warm golden-olive steam wisps */}
      {STEAM_PATHS.map((s, idx) => (
        <motion.div
          key={`steam-${idx}`}
          style={{ left: s.left, width: s.size, height: s.size * 1.6 }}
          initial={{ y: "110%", opacity: 0, scale: 0.7 }}
          animate={{
            y: ["110%", "20%", "-25%"],
            opacity: [0, 0.22, 0],
            scale: [0.7, 1.15, 1.4],
            x: [0, 18, -14, 8],
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute bottom-0 rounded-full bg-gradient-to-t from-[#E8B838]/35 via-[#5C732F]/15 to-transparent blur-2xl"
        />
      ))}

      {/* Floating tea-leaf particles */}
      {LEAF_PARTICLES.map((p, idx) => (
        <motion.div
          key={`leaf-${idx}`}
          style={{ left: p.left, top: p.top }}
          animate={{
            y: [0, -26, 0],
            x: [0, 14, -10, 0],
            rotate: [0, 25, -15, 0],
            opacity: [0.3, 0.65, 0.3],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute h-3 w-5 rounded-tl-full rounded-br-full border border-[#5C732F]/40 bg-[#5C732F]/20 backdrop-blur-sm"
        />
      ))}
    </div>
  );
}
