"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Replays on fresh page load/refresh, stays skipped during in-app navigation
let introPlayedInMemory = false;

interface VaporParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  phase: number;
}

export function TeaIntroSplash() {
  const [visible, setVisible] = useState(!introPlayedInMemory);
  const [phase, setPhase] = useState<"pour" | "settle" | "fade">("pour");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!visible) return;

    const t1 = setTimeout(() => setPhase("settle"), 1900);
    const t2 = setTimeout(() => setPhase("fade"), 2650);
    const t3 = setTimeout(() => {
      introPlayedInMemory = true;
      setVisible(false);
    }, 3350);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [visible]);

  // Lightweight 60fps Canvas for realistic delicate tea vapor (no SVG blur lag)
  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 260;
    const height = 220;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const particles: VaporParticle[] = [];

    function spawnParticle() {
      particles.push({
        x: width / 2 + (Math.random() - 0.5) * 64,
        y: height - 12 + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(0.75 + Math.random() * 0.65),
        size: 14 + Math.random() * 18,
        alpha: 0,
        life: 0,
        maxLife: 85 + Math.random() * 55,
        phase: Math.random() * Math.PI * 2,
      });
    }

    let frame = 0;
    function render() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      frame += 1;

      if (frame % 3 === 0 && particles.length < 36) {
        spawnParticle();
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += 1;
        const progress = p.life / p.maxLife;

        // Realistic gentle curl & upward drift
        p.x += p.vx + Math.sin(p.life * 0.045 + p.phase) * 0.38;
        p.y += p.vy;
        p.size += 0.22;

        // Smooth fade-in then soft dissipation
        p.alpha =
          progress < 0.22
            ? (progress / 0.22) * 0.16
            : (1 - (progress - 0.22) / 0.78) * 0.16;

        const grad = ctx.createRadialGradient(
          p.x,
          p.y,
          p.size * 0.1,
          p.x,
          p.y,
          p.size
        );
        grad.addColorStop(0, `rgba(255, 253, 248, ${p.alpha})`);
        grad.addColorStop(0.55, `rgba(255, 250, 240, ${p.alpha * 0.45})`);
        grad.addColorStop(1, "rgba(255, 250, 240, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
        }
      }

      rafId = requestAnimationFrame(render);
    }

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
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
          animate={phase === "fade" ? { opacity: 0 } : { opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#FCF9F0] via-[#F9F3E3] to-[#EFE5CC] select-none will-change-[opacity]"
        >
          {/* Warm morning sunlight glow */}
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.85),rgba(232,184,56,0.12)_55%,transparent_78%)]"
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

          {/* Main Realistic Studio Tea Scene */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={
              phase === "fade"
                ? { opacity: 0, scale: 1.03, y: -8 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex w-full max-w-[360px] sm:max-w-[420px] flex-col items-center px-4 will-change-transform"
          >
            {/* 60fps Realistic Vapor Canvas positioned right above the cup */}
            <canvas
              ref={canvasRef}
              className="pointer-events-none absolute top-[18%] left-1/2 -translate-x-1/2 w-[230px] h-[195px] sm:w-[260px] sm:h-[220px] z-20"
              aria-hidden="true"
            />

            <svg
              viewBox="0 0 400 390"
              className="relative z-10 w-full h-auto overflow-visible"
              aria-label="Realistic tea pouring intro animation"
            >
              <defs>
                {/* Realistic 3D porcelain white shading */}
                <linearGradient id="realPorcelain" x1="0" y1="0" x2="1" y2="0.15">
                  <stop offset="0%" stopColor="#E6E1D6" />
                  <stop offset="22%" stopColor="#FFFFFF" />
                  <stop offset="55%" stopColor="#FDFCF9" />
                  <stop offset="85%" stopColor="#F2EFE6" />
                  <stop offset="100%" stopColor="#DCD6C8" />
                </linearGradient>

                {/* Realistic saucer shading */}
                <radialGradient id="realSaucer" cx="48%" cy="42%" r="55%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="70%" stopColor="#F5F2EA" />
                  <stop offset="100%" stopColor="#DDD7C8" />
                </radialGradient>

                {/* Realistic brewed tea liquid (warm golden-amber chai, not heavy dark brown) */}
                <radialGradient id="realChai" cx="46%" cy="42%" r="58%">
                  <stop offset="0%" stopColor="#F2BA63" />
                  <stop offset="50%" stopColor="#D18234" />
                  <stop offset="88%" stopColor="#A8591C" />
                  <stop offset="100%" stopColor="#854010" />
                </radialGradient>

                {/* Realistic translucent pouring tea stream */}
                <linearGradient id="realStream" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#F7D48E" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#DC8E3D" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#B86622" stopOpacity="0.9" />
                </linearGradient>

                {/* Brushed champagne-gold kettle */}
                <linearGradient id="realKettle" x1="0" y1="0" x2="1" y2="0.2">
                  <stop offset="0%" stopColor="#D7C7A3" />
                  <stop offset="28%" stopColor="#FBF6E9" />
                  <stop offset="65%" stopColor="#EAE0C8" />
                  <stop offset="100%" stopColor="#C4B188" />
                </linearGradient>

                {/* Contact shadow under saucer */}
                <radialGradient id="tableShadow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#4A3B22" stopOpacity="0.24" />
                  <stop offset="65%" stopColor="#4A3B22" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#4A3B22" stopOpacity="0" />
                </radialGradient>

                <clipPath id="realRimClip">
                  <ellipse cx="200" cy="236" rx="64" ry="17" />
                </clipPath>
              </defs>

              {/* Soft Realistic Table Contact Shadow */}
              <ellipse cx="200" cy="346" rx="115" ry="20" fill="url(#tableShadow)" />

              {/* REALISTIC PORCELAIN & CHAMPAGNE-GOLD TEAPOT */}
              <motion.g
                initial={{ rotate: 12, x: 20, y: -12, opacity: 0 }}
                animate={
                  phase === "pour"
                    ? { rotate: -25, x: 0, y: 0, opacity: 1 }
                    : { rotate: -8, x: 28, y: -24, opacity: 0 }
                }
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "268px 108px" }}
              >
                {/* Kettle Body */}
                <path
                  d="M214 78 C214 60, 290 60, 290 78 L298 140 C300 155, 284 164, 252 164 C220 164, 204 155, 206 140 Z"
                  fill="url(#realKettle)"
                  stroke="#C4B491"
                  strokeWidth="1.5"
                />
                {/* Specular vertical highlight */}
                <path
                  d="M224 84 C222 106, 220 132, 223 150"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                {/* Kettle Lid */}
                <ellipse
                  cx="252"
                  cy="76"
                  rx="36"
                  ry="8"
                  fill="#FBF8F1"
                  stroke="#C9BA97"
                  strokeWidth="1.5"
                />
                <circle cx="252" cy="65" r="5.5" fill="#D4AF37" />
                {/* Spout */}
                <path
                  d="M208 122 L170 108 C165 106, 163 113, 168 117 L206 138 Z"
                  fill="url(#realKettle)"
                  stroke="#C4B491"
                  strokeWidth="1.5"
                />
                {/* Handle */}
                <path
                  d="M292 88 C326 88, 328 136, 292 138"
                  fill="none"
                  stroke="#D8CAA8"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </motion.g>

              {/* SHIMMERING REALISTIC TEA STREAM */}
              <motion.path
                d="M198 144 Q197 192 200 238"
                fill="none"
                stroke="url(#realStream)"
                strokeWidth="6.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={
                  phase === "pour"
                    ? { pathLength: [0, 1, 1], opacity: [0, 0.95, 0.95] }
                    : { pathLength: 0, opacity: 0 }
                }
                transition={{ duration: 1.65, times: [0, 0.22, 1], ease: "easeInOut" }}
              />

              {/* PURE WHITE CERAMIC SAUCER */}
              <ellipse
                cx="200"
                cy="332"
                rx="96"
                ry="18"
                fill="url(#realSaucer)"
                stroke="#DFD9CA"
                strokeWidth="1.5"
              />
              <ellipse
                cx="200"
                cy="330"
                rx="58"
                ry="8.5"
                fill="#EDE8DC"
              />

              {/* PURE WHITE CERAMIC CUP (Remains Crisp White!) */}
              <g>
                {/* Cup Handle (Pure White) */}
                <path
                  d="M266 250 C299 250, 299 304, 256 304"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="11"
                  strokeLinecap="round"
                />
                <path
                  d="M266 250 C299 250, 299 304, 256 304"
                  fill="none"
                  stroke="#DCD6C8"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />

                {/* Cup Outer Body (Always Glossy White Porcelain) */}
                <path
                  d="M130 236 L270 236 L258 308 C253 328, 232 336, 200 336 C168 336, 147 328, 142 308 Z"
                  fill="url(#realPorcelain)"
                  stroke="#DFD9CA"
                  strokeWidth="1.5"
                />

                {/* Glossy vertical porcelain highlight on left curve */}
                <path
                  d="M146 250 C148 276, 152 302, 160 320"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.8"
                />

                {/* Subtle Olive & Gold Tea Leaf Crest */}
                <g transform="translate(200, 288)" opacity="0.85">
                  <path
                    d="M-8 3 C-8 -5, 2 -9, 9 -7 C9 1, 1 9, -8 3 Z"
                    fill="#5C732F"
                  />
                  <path
                    d="M-6 2 Q1 -2 7 -5"
                    stroke="#E8B838"
                    strokeWidth="1.2"
                    fill="none"
                  />
                </g>

                {/* Cup Top Inner Rim */}
                <ellipse
                  cx="200"
                  cy="236"
                  rx="70"
                  ry="19"
                  fill="#F6F3EB"
                  stroke="#E5DEC9"
                  strokeWidth="1.8"
                />

                {/* Real Tea Liquid strictly inside the top rim */}
                <g clipPath="url(#realRimClip)">
                  <motion.ellipse
                    cx="200"
                    cy="239"
                    fill="url(#realChai)"
                    initial={{ rx: 14, ry: 4, opacity: 0 }}
                    animate={{ rx: 64, ry: 17, opacity: 1 }}
                    transition={{ duration: 1.7, ease: [0.22, 1, 0.36, 1] }}
                  />

                  {/* Specular light reflection & micro-foam bubbles on tea surface */}
                  <motion.ellipse
                    cx="182"
                    cy="236"
                    rx="18"
                    ry="4"
                    fill="#FFFDF8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.22 }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                  />
                  <motion.ellipse
                    cx="200"
                    cy="238"
                    fill="none"
                    stroke="#FFF9EC"
                    strokeWidth="1.2"
                    animate={{
                      rx: [6, 48],
                      ry: [2, 12],
                      opacity: [0.65, 0],
                    }}
                    transition={{
                      duration: 1.35,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                </g>
              </g>
            </svg>

            {/* Clean Brand Caption */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.55 }}
              className="-mt-3 text-center"
            >
              <p className="font-malayalam text-sm font-bold text-[#5C732F] sm:text-base">
                നൂറുൽ ഹിദായ ചായപ്പൊടി ചലഞ്ച് 3.0
              </p>
              <p className="mt-0.5 font-heading text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8E7A55]">
                Brewing Hope Together
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
