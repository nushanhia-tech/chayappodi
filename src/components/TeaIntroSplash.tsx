"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Replays on fresh page load/refresh, stays skipped during in-app navigation
let introPlayedInMemory = false;

export function TeaIntroSplash() {
  const [visible, setVisible] = useState(!introPlayedInMemory);
  const [phase, setPhase] = useState<"pour" | "zoom" | "dissolve">("pour");

  useEffect(() => {
    if (!visible) return;

    const t1 = setTimeout(() => setPhase("zoom"), 1850);
    const t2 = setTimeout(() => setPhase("dissolve"), 2850);
    const t3 = setTimeout(() => {
      introPlayedInMemory = true;
      setVisible(false);
    }, 3650);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [visible]);

  function handleSkip() {
    introPlayedInMemory = true;
    setVisible(false);
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="tea-intro-overlay"
          initial={{ opacity: 1 }}
          animate={
            phase === "dissolve"
              ? { opacity: 0, scale: 1.08 }
              : { opacity: 1, scale: 1 }
          }
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#FBF6E8] select-none"
        >
          {/* Warm cozy ambient glow */}
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(226,155,59,0.22),rgba(251,246,232,0.95)_68%)]"
            aria-hidden="true"
          />

          {/* Subtle Skip Intro button */}
          <button
            type="button"
            onClick={handleSkip}
            className="absolute right-4 top-4 z-30 rounded-full border border-[#8B4A1D]/25 bg-[#FFFDF7]/85 px-4 py-1.5 font-heading text-xs font-bold text-[#6E3914] shadow-sm backdrop-blur-sm hover:bg-[#8B4A1D] hover:text-white transition sm:right-6 sm:top-6"
          >
            Skip Intro →
          </button>

          {/* Subtle title pill at bottom */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={
              phase === "pour"
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 12 }
            }
            transition={{ duration: 0.45 }}
            className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-center"
          >
            <span className="inline-block rounded-full border border-[#B6692C]/25 bg-[#FFFDF7]/90 px-4 py-1.5 font-heading text-xs font-extrabold tracking-widest uppercase text-[#8B4A1D] shadow-sm">
              Chayappodi Tea Challenge 3.0
            </span>
          </motion.div>

          {/* Main Animated 2D Cartoon Scene */}
          <motion.div
            animate={
              phase === "zoom"
                ? { scale: 6.2, y: -155 }
                : phase === "dissolve"
                ? { scale: 9, y: -220 }
                : { scale: 1, y: 0 }
            }
            transition={{
              duration: phase === "zoom" ? 1.05 : 0.8,
              ease: [0.65, 0, 0.35, 1],
            }}
            className="relative flex items-center justify-center w-full max-w-[440px] px-4"
            style={{ transformOrigin: "50% 66%" }}
          >
            <svg
              viewBox="0 0 400 440"
              className="w-full h-auto overflow-visible drop-shadow-sm"
              aria-label="Cartoon tea pouring animation"
            >
              <defs>
                {/* Tea liquid gradient */}
                <linearGradient id="teaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E29B3B" />
                  <stop offset="45%" stopColor="#B6692C" />
                  <stop offset="100%" stopColor="#7C3F16" />
                </linearGradient>

                {/* Stream gradient */}
                <linearGradient id="streamGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F2C063" />
                  <stop offset="100%" stopColor="#B6692C" />
                </linearGradient>

                {/* Clip path for tea rising inside the cup */}
                <clipPath id="cupInteriorClip">
                  <path d="M132 252 L268 252 L256 322 C252 342 232 350 200 350 C168 350 148 342 144 322 Z" />
                </clipPath>

                {/* Clip path for top rim tea surface during zoom */}
                <clipPath id="cupRimClip">
                  <ellipse cx="200" cy="252" rx="68" ry="18" />
                </clipPath>
              </defs>

              {/* Subtle Chai Spice Accents (Cardamom pods & golden sparkles) */}
              <motion.g
                animate={
                  phase === "pour"
                    ? { opacity: 0.85, y: [0, -6, 0] }
                    : { opacity: 0 }
                }
                transition={{ duration: 2.4, repeat: Infinity }}
              >
                <ellipse
                  cx="78"
                  cy="298"
                  rx="7"
                  ry="4"
                  transform="rotate(-25 78 298)"
                  fill="#6E8438"
                />
                <ellipse
                  cx="322"
                  cy="318"
                  rx="6"
                  ry="3.5"
                  transform="rotate(20 322 318)"
                  fill="#6E8438"
                />
                <circle cx="95" cy="215" r="3" fill="#E29B3B" />
                <circle cx="315" cy="240" r="2.5" fill="#E29B3B" />
              </motion.g>

              {/* FLOATING CARTOON HAND + TEA KETTLE (Fades away on zoom) */}
              <motion.g
                initial={{ rotate: 8, x: 18, y: -12, opacity: 0 }}
                animate={
                  phase === "pour"
                    ? { rotate: -26, x: 0, y: 0, opacity: 1 }
                    : { rotate: -14, x: 24, y: -30, opacity: 0 }
                }
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "265px 115px" }}
              >
                {/* Kettle Body (Flat 2D Cartoon) */}
                <path
                  d="M210 78 C210 60, 295 60, 295 78 L304 148 C306 164, 290 174, 252 174 C214 174, 198 164, 200 148 Z"
                  fill="#D4843E"
                  stroke="#6E3914"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                {/* Kettle Highlight */}
                <path
                  d="M216 92 L212 145"
                  stroke="#F5C97B"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                {/* Kettle Lid */}
                <ellipse
                  cx="252"
                  cy="76"
                  rx="40"
                  ry="10"
                  fill="#F2C063"
                  stroke="#6E3914"
                  strokeWidth="3.5"
                />
                <circle
                  cx="252"
                  cy="63"
                  r="7"
                  fill="#8B4A1D"
                  stroke="#6E3914"
                  strokeWidth="3"
                />
                {/* Kettle Spout */}
                <path
                  d="M204 128 L164 114 C158 112, 155 120, 162 124 L201 146 Z"
                  fill="#D4843E"
                  stroke="#6E3914"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                {/* Kettle Handle */}
                <path
                  d="M298 92 C334 92, 336 146, 298 148"
                  fill="none"
                  stroke="#6E3914"
                  strokeWidth="7"
                  strokeLinecap="round"
                />

                {/* Stylized Floating Cartoon Hand gripping handle (No arm/body) */}
                <g>
                  {/* Palm / Back of hand */}
                  <rect
                    x="306"
                    y="94"
                    width="36"
                    height="42"
                    rx="16"
                    fill="#F3C19D"
                    stroke="#6E3914"
                    strokeWidth="3.5"
                  />
                  {/* Thumb */}
                  <rect
                    x="298"
                    y="88"
                    width="18"
                    height="12"
                    rx="6"
                    fill="#F3C19D"
                    stroke="#6E3914"
                    strokeWidth="3"
                  />
                  {/* Curled Fingers */}
                  <line
                    x1="312"
                    y1="108"
                    x2="328"
                    y2="108"
                    stroke="#6E3914"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="312"
                    y1="120"
                    x2="328"
                    y2="120"
                    stroke="#6E3914"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </g>
              </motion.g>

              {/* POURING TEA STREAM */}
              <motion.path
                d="M198 156 Q196 205 198 256"
                fill="none"
                stroke="url(#streamGrad)"
                strokeWidth="9"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={
                  phase === "pour"
                    ? {
                        pathLength: [0, 1, 1],
                        opacity: [0, 1, 1],
                        strokeWidth: [7, 10, 8],
                      }
                    : { pathLength: 0, opacity: 0 }
                }
                transition={{
                  duration: 1.5,
                  times: [0, 0.25, 1],
                  ease: "easeInOut",
                }}
              />

              {/* SAUCER */}
              <ellipse
                cx="200"
                cy="354"
                rx="96"
                ry="18"
                fill="#FFFDF7"
                stroke="#6E3914"
                strokeWidth="4"
              />
              <ellipse
                cx="200"
                cy="353"
                rx="62"
                ry="9"
                fill="#F0E4CC"
              />

              {/* CUTE CARTOON TEA CUP (Chaya Cup) */}
              <g>
                {/* Cup Handle */}
                <path
                  d="M266 266 C298 266, 298 318, 258 318"
                  fill="none"
                  stroke="#FFFDF7"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M266 266 C298 266, 298 318, 258 318"
                  fill="none"
                  stroke="#6E3914"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* Cup Outer Body */}
                <path
                  d="M128 250 L272 250 L260 324 C255 346, 234 354, 200 354 C166 354, 145 346, 140 324 Z"
                  fill="#FFFDF7"
                  stroke="#6E3914"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />

                {/* Rising Tea Liquid inside Cup */}
                <g clipPath="url(#cupInteriorClip)">
                  <motion.rect
                    x="125"
                    width="150"
                    height="120"
                    fill="url(#teaGrad)"
                    initial={{ y: 355 }}
                    animate={
                      phase === "pour"
                        ? { y: 256 }
                        : { y: 250 }
                    }
                    transition={{ duration: 1.7, ease: [0.22, 1, 0.36, 1] }}
                  />
                </g>

                {/* Cute Minimalist Cup Rim */}
                <ellipse
                  cx="200"
                  cy="252"
                  rx="72"
                  ry="19"
                  fill="#F3E5CE"
                  stroke="#6E3914"
                  strokeWidth="4"
                />

                {/* Top Tea Surface + Rippling Swirls (fills screen during zoom!) */}
                <g clipPath="url(#cupRimClip)">
                  <motion.ellipse
                    cx="200"
                    cy="254"
                    rx="69"
                    ry="17"
                    fill="url(#teaGrad)"
                    initial={{ opacity: 0.2 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1.2 }}
                  />

                  {/* Concentric Rippling Waves & Creamy Chai Swirls */}
                  <motion.ellipse
                    cx="200"
                    cy="254"
                    rx="18"
                    ry="5"
                    fill="none"
                    stroke="#F5C97B"
                    strokeWidth="2"
                    animate={{
                      rx: [10, 58],
                      ry: [3, 14],
                      opacity: [0.9, 0],
                    }}
                    transition={{
                      duration: 1.2,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                  <motion.ellipse
                    cx="200"
                    cy="254"
                    rx="12"
                    ry="3"
                    fill="none"
                    stroke="#FFFDF7"
                    strokeWidth="1.6"
                    animate={{
                      rx: [8, 48],
                      ry: [2, 12],
                      opacity: [0.85, 0],
                    }}
                    transition={{
                      duration: 1.2,
                      delay: 0.55,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                  <motion.path
                    d="M175 254 Q195 247 215 254 T242 253"
                    fill="none"
                    stroke="#F5C97B"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.65"
                    animate={{
                      rotate: [0, 360],
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    style={{ transformOrigin: "200px 254px" }}
                  />
                </g>
              </g>

              {/* GENTLE SWIRLING STEAM RISING FROM HOT TEA */}
              <motion.g
                animate={phase === "pour" ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                {[
                  { d: "M176 238 Q166 218 180 198 Q192 180 178 162", delay: 0 },
                  { d: "M202 234 Q214 212 198 192 Q186 172 204 152", delay: 0.45 },
                  { d: "M226 238 Q236 218 222 198 Q212 182 226 166", delay: 0.9 },
                ].map((steam, i) => (
                  <motion.path
                    key={i}
                    d={steam.d}
                    fill="none"
                    stroke="#FFFDF7"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0, y: 8 }}
                    animate={{
                      pathLength: [0, 1, 0.8],
                      opacity: [0, 0.8, 0],
                      y: [8, -14, -28],
                    }}
                    transition={{
                      duration: 2.0,
                      delay: steam.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </motion.g>
            </svg>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
