"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Replays on fresh page load/refresh, stays skipped during in-app navigation
let introPlayedInMemory = false;

export function TeaIntroSplash() {
  const [visible, setVisible] = useState(!introPlayedInMemory);
  const [phase, setPhase] = useState<"pour" | "settle" | "reveal">("pour");

  useEffect(() => {
    if (!visible) return;

    const t1 = setTimeout(() => setPhase("settle"), 1950);
    const t2 = setTimeout(() => setPhase("reveal"), 2650);
    const t3 = setTimeout(() => {
      introPlayedInMemory = true;
      setVisible(false);
    }, 3550);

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
            phase === "reveal"
              ? {
                  opacity: 0,
                  clipPath: "circle(0% at 50% 54%)",
                }
              : {
                  opacity: 1,
                  clipPath: "circle(150% at 50% 54%)",
                }
          }
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#FDFBF3] select-none"
        >
          {/* Soft warm creamy-gold ambient glow (minimal brown, airy & premium) */}
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_52%,rgba(232,184,56,0.18),rgba(253,251,243,0.96)_65%)]"
            aria-hidden="true"
          />

          {/* Subtle Skip Intro button */}
          <button
            type="button"
            onClick={handleSkip}
            className="absolute right-4 top-4 z-30 rounded-full border border-[#5C732F]/25 bg-white/90 px-4 py-1.5 font-heading text-xs font-bold text-[#3E4F1E] shadow-sm backdrop-blur-sm hover:bg-[#5C732F] hover:text-white transition sm:right-6 sm:top-6"
          >
            Skip Intro →
          </button>

          {/* Main Premium Tea Illustration Scene */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={
              phase === "reveal"
                ? { opacity: 0, y: -18, scale: 0.96 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex w-full max-w-[380px] sm:max-w-[420px] flex-col items-center px-4"
          >
            <svg
              viewBox="0 0 400 400"
              className="w-full h-auto overflow-visible"
              aria-label="Premium tea pouring intro animation"
            >
              <defs>
                {/* Warm golden-amber tea liquid (not heavy dark brown) */}
                <radialGradient id="amberTea" cx="50%" cy="45%" r="55%">
                  <stop offset="0%" stopColor="#F4C16D" />
                  <stop offset="65%" stopColor="#D68C3B" />
                  <stop offset="100%" stopColor="#B86B26" />
                </radialGradient>

                {/* Silky pouring tea ribbon */}
                <linearGradient id="teaRibbon" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F7D288" />
                  <stop offset="55%" stopColor="#DF9541" />
                  <stop offset="100%" stopColor="#C4772C" />
                </linearGradient>

                {/* Soft porcelain shading for pure white cup */}
                <linearGradient id="porcelainWhite" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#F5F3EC" />
                  <stop offset="35%" stopColor="#FFFFFF" />
                  <stop offset="80%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#EDE9DE" />
                </linearGradient>

                {/* Soft natural steam blur */}
                <filter id="steamBlur" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="5.5" />
                </filter>

                {/* Clip strictly to the top oval opening of the cup */}
                <clipPath id="topRimLiquidClip">
                  <ellipse cx="200" cy="242" rx="64" ry="17" />
                </clipPath>
              </defs>

              {/* Soft ambient shadow under saucer */}
              <ellipse
                cx="200"
                cy="346"
                rx="96"
                ry="12"
                fill="#5C732F"
                opacity="0.08"
              />

              {/* FLOATING HAND + WHITE & GOLD PORCELAIN TEAPOT */}
              <motion.g
                initial={{ rotate: 10, x: 22, y: -14, opacity: 0 }}
                animate={
                  phase === "pour"
                    ? { rotate: -26, x: 0, y: 0, opacity: 1 }
                    : { rotate: -6, x: 28, y: -26, opacity: 0 }
                }
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "268px 112px" }}
              >
                {/* Teapot Body (Warm Creamy White Porcelain with subtle gold trim) */}
                <path
                  d="M212 82 C212 64, 292 64, 292 82 L300 144 C302 158, 286 168, 252 168 C218 168, 202 158, 204 144 Z"
                  fill="url(#porcelainWhite)"
                  stroke="#D9CEB8"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                {/* Gold trim band */}
                <path
                  d="M208 144 Q252 154 296 144"
                  fill="none"
                  stroke="#E8B838"
                  strokeWidth="2.5"
                  opacity="0.85"
                />
                {/* Teapot Lid */}
                <ellipse
                  cx="252"
                  cy="80"
                  rx="38"
                  ry="9"
                  fill="#FFFFFF"
                  stroke="#D9CEB8"
                  strokeWidth="2"
                />
                <circle
                  cx="252"
                  cy="68"
                  r="6"
                  fill="#E8B838"
                />
                {/* Teapot Spout */}
                <path
                  d="M206 124 L168 110 C162 108, 160 116, 166 120 L204 140 Z"
                  fill="#FFFFFF"
                  stroke="#D9CEB8"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                {/* Teapot Handle */}
                <path
                  d="M294 92 C328 92, 330 140, 294 142"
                  fill="none"
                  stroke="#E5DEC9"
                  strokeWidth="7"
                  strokeLinecap="round"
                />

                {/* Neat Stylized Floating Hand (no arm/body) */}
                <g>
                  <rect
                    x="303"
                    y="94"
                    width="34"
                    height="38"
                    rx="15"
                    fill="#F7D3BA"
                    stroke="#D6A484"
                    strokeWidth="2"
                  />
                  <rect
                    x="296"
                    y="88"
                    width="17"
                    height="10"
                    rx="5"
                    fill="#F7D3BA"
                    stroke="#D6A484"
                    strokeWidth="1.8"
                  />
                  <line
                    x1="310"
                    y1="108"
                    x2="325"
                    y2="108"
                    stroke="#D6A484"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <line
                    x1="310"
                    y1="118"
                    x2="325"
                    y2="118"
                    stroke="#D6A484"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </g>
              </motion.g>

              {/* SILKY GOLDEN-AMBER TEA POURING STREAM (Into top rim only) */}
              <motion.path
                d="M198 148 Q197 196 199 243"
                fill="none"
                stroke="url(#teaRibbon)"
                strokeWidth="7.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={
                  phase === "pour"
                    ? {
                        pathLength: [0, 1, 1],
                        opacity: [0, 0.95, 0.95],
                        strokeWidth: [5.5, 8, 6.5],
                      }
                    : { pathLength: 0, opacity: 0 }
                }
                transition={{
                  duration: 1.7,
                  times: [0, 0.2, 1],
                  ease: "easeInOut",
                }}
              />

              {/* PURE WHITE PORCELAIN SAUCER */}
              <ellipse
                cx="200"
                cy="336"
                rx="94"
                ry="17"
                fill="#FFFFFF"
                stroke="#E4DEC9"
                strokeWidth="2.5"
              />
              <ellipse
                cx="200"
                cy="335"
                rx="60"
                ry="8"
                fill="#F5F1E6"
              />

              {/* PURE WHITE PORCELAIN TEA CUP (Never changes color!) */}
              <g>
                {/* Cup Handle (Pure White) */}
                <path
                  d="M266 256 C298 256, 298 308, 256 308"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="11"
                  strokeLinecap="round"
                />
                <path
                  d="M266 256 C298 256, 298 308, 256 308"
                  fill="none"
                  stroke="#E4DEC9"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Cup Outer Body (Always Crisp White Porcelain) */}
                <path
                  d="M130 242 L270 242 L258 312 C253 332, 232 340, 200 340 C168 340, 147 332, 142 312 Z"
                  fill="url(#porcelainWhite)"
                  stroke="#E4DEC9"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />

                {/* Subtle Olive & Gold Tea Leaf Emblem on the White Cup */}
                <g transform="translate(200, 293)" opacity="0.85">
                  <path
                    d="M-8 3 C-8 -5, 2 -9, 9 -7 C9 1, 1 9, -8 3 Z"
                    fill="#5C732F"
                  />
                  <path
                    d="M-6 2 Q1 -2 7 -5"
                    stroke="#F2C94C"
                    strokeWidth="1.2"
                    fill="none"
                  />
                </g>

                {/* Cup Top Inner Porcelain Rim */}
                <ellipse
                  cx="200"
                  cy="242"
                  rx="70"
                  ry="19"
                  fill="#F7F4EB"
                  stroke="#E8B838"
                  strokeWidth="2"
                />

                {/* Tea Liquid Strictly Inside the Top Rim Opening */}
                <g clipPath="url(#topRimLiquidClip)">
                  <motion.ellipse
                    cx="200"
                    cy="245"
                    fill="url(#amberTea)"
                    initial={{ rx: 14, ry: 4, opacity: 0 }}
                    animate={
                      phase === "pour"
                        ? { rx: 64, ry: 17, opacity: 1 }
                        : { rx: 64, ry: 17, opacity: 1 }
                    }
                    transition={{ duration: 1.75, ease: [0.22, 1, 0.36, 1] }}
                  />

                  {/* Gentle Golden Ripple on Tea Surface */}
                  <motion.ellipse
                    cx="200"
                    cy="244"
                    fill="none"
                    stroke="#FFFDF7"
                    strokeWidth="1.5"
                    animate={{
                      rx: [8, 52],
                      ry: [2, 13],
                      opacity: [0.75, 0],
                    }}
                    transition={{
                      duration: 1.4,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                </g>
              </g>

              {/* NATURAL ORGANIC DRIFTING STEAM (Soft blurred wisps, gentle sway) */}
              <g filter="url(#steamBlur)">
                {[
                  {
                    cx: 184,
                    cy: 222,
                    rx: 12,
                    ry: 20,
                    dx: [-4, 7, -3],
                    delay: 0.2,
                    dur: 2.6,
                  },
                  {
                    cx: 202,
                    cy: 218,
                    rx: 15,
                    ry: 24,
                    dx: [5, -6, 4],
                    delay: 0.65,
                    dur: 2.9,
                  },
                  {
                    cx: 218,
                    cy: 224,
                    rx: 11,
                    ry: 18,
                    dx: [-3, 6, -4],
                    delay: 1.05,
                    dur: 2.5,
                  },
                ].map((w, idx) => (
                  <motion.ellipse
                    key={idx}
                    cx={w.cx}
                    cy={w.cy}
                    rx={w.rx}
                    ry={w.ry}
                    fill="#FFFFFF"
                    initial={{ opacity: 0, y: 12, scale: 0.7 }}
                    animate={{
                      opacity: [0, 0.65, 0.45, 0],
                      y: [10, -28, -68, -105],
                      x: w.dx,
                      scale: [0.75, 1.1, 1.45, 1.75],
                    }}
                    transition={{
                      duration: w.dur,
                      delay: w.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </g>

              {/* Subtle Expanding Tea-Aroma Aura Rings during Settle Phase */}
              {phase !== "pour" && (
                <>
                  <motion.ellipse
                    cx="200"
                    cy="244"
                    fill="none"
                    stroke="#E8B838"
                    strokeWidth="2"
                    initial={{ rx: 64, ry: 18, opacity: 0.7 }}
                    animate={{ rx: 220, ry: 90, opacity: 0 }}
                    transition={{ duration: 1.1, ease: "easeOut" }}
                  />
                  <motion.ellipse
                    cx="200"
                    cy="244"
                    fill="none"
                    stroke="#5C732F"
                    strokeWidth="1.5"
                    initial={{ rx: 64, ry: 18, opacity: 0.5 }}
                    animate={{ rx: 260, ry: 110, opacity: 0 }}
                    transition={{ duration: 1.2, delay: 0.15, ease: "easeOut" }}
                  />
                </>
              )}
            </svg>

            {/* Elegant Editorial Caption */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.6 }}
              className="-mt-4 text-center"
            >
              <p className="font-malayalam text-sm font-bold text-[#5C732F] sm:text-base">
                നൂറുൽ ഹിദായ ചായപ്പൊടി ചലഞ്ച് 3.0
              </p>
              <p className="mt-0.5 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8E7A55]">
                Brewing Hope Together
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
