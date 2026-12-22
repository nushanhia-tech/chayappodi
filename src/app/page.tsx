"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  ChevronDown,
  Coffee,
  Crown,
  Medal,
  PackageSearch,
  ShieldCheck,
  Users,
} from "lucide-react";
import { TeaParticles } from "@/components/TeaParticles";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import {
  computeContributorLeaderboard,
  computeImpactStats,
  fetchOrders,
  fetchStockLogs,
} from "@/lib/data";
import type { ContributorRank, ImpactStats } from "@/types/database";

function WavyDivider() {
  return (
    <svg
      viewBox="0 0 320 18"
      fill="none"
      className="mx-auto h-4 w-56 sm:w-72 text-[#5C732F]/35"
      aria-hidden="true"
    >
      <path
        d="M2 5 Q12 1, 22 5 T42 5 T62 5 T82 5 T102 5 T122 5 T142 5 T162 5 T182 5 T202 5 T222 5 T242 5 T262 5 T282 5 T302 5 T318 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M2 12 Q12 8, 22 12 T42 12 T62 12 T82 12 T102 12 T122 12 T142 12 T162 12 T182 12 T202 12 T222 12 T242 12 T262 12 T282 12 T302 12 T318 12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function HomePage() {
  const [stats, setStats] = useState<ImpactStats>({
    totalKgDonated: 0,
    totalContributors: 0,
    currentStockKg: 0,
    totalOrders: 0,
    totalCollectedAmount: 0,
    pendingAmount: 0,
  });
  const [leaderboard, setLeaderboard] = useState<ContributorRank[]>([]);
  const [visibleRanks, setVisibleRanks] = useState(50);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [orders, stockLogs] = await Promise.all([
          fetchOrders(),
          fetchStockLogs(),
        ]);
        if (!active) return;
        setStats(computeImpactStats(orders, stockLogs));
        setLeaderboard(computeContributorLeaderboard(orders));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const topThree = leaderboard.slice(0, 3);
  const restList = leaderboard.slice(3, 3 + visibleRanks);
  const hasMoreRanks = leaderboard.length > 3 + visibleRanks;

  return (
    <div className="flex flex-col">
      {/* FULL-SCREEN FIRST PAGE POSTER MATCHING USER DESIGN */}
      <section className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden hex-pattern px-4 py-6 sm:px-8 sm:py-10">
        <TeaParticles />

        {/* Golden corner glow & soft curved arcs matching the poster */}
        <div
          className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#E8B838]/35 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[#E8B838]/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-12 -right-24 w-48 rounded-full border-2 border-[#E8B838]/25"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-16 -left-24 w-44 rounded-full border-2 border-[#E8B838]/20"
          aria-hidden="true"
        />

        {/* Top Bar: Subtle Track icon + Admin icon at top-right */}
        <div className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-end gap-2">
          <Link
            href="/track"
            title="Track Order"
            aria-label="Track Order"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#5C732F]/25 bg-white/80 text-[#5C732F] shadow-sm backdrop-blur-sm hover:bg-[#5C732F] hover:text-white transition"
          >
            <PackageSearch className="h-4 w-4" />
          </Link>
          <Link
            href="/admin"
            title="Admin Portal"
            aria-label="Admin Portal"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#5C732F]/25 bg-white/80 text-[#5C732F] shadow-sm backdrop-blur-sm hover:bg-[#5C732F] hover:text-white transition"
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>
        </div>

        {/* Center Poster Content (Phone: single-column poster, Desktop: wide 2-column layout) */}
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center py-6 lg:py-10">
          <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left / Main Poster Column */}
            <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left">
              {/* Top wavy lines */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0.7 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.5 }}
                className="mb-6 lg:mb-5"
              >
                <WavyDivider />
              </motion.div>

              {/* Malayalam Tagline */}
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="font-malayalam text-sm font-semibold leading-relaxed text-[#4A5D23] sm:text-base lg:text-lg"
              >
                <p>പ്രഭാതങ്ങൾക്ക് ഉണർവേകാൻ..</p>
                <p>നൂറുൽ ഹിദായക്ക് കരുത്തേകാൻ...</p>
              </motion.div>

              {/* Main Slanted Chayappodi Challenge 3.0 Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.18 }}
                className="relative mt-7 mb-8 lg:mt-6 lg:mb-8"
              >
                <span className="font-malayalam block text-xl font-extrabold text-[#3E4F1E] sm:text-2xl lg:text-3xl">
                  നൂറുൽ ഹിദായ
                </span>

                <div className="relative mt-2 inline-block rounded-2xl bg-[#5C732F] px-7 py-4 text-white shadow-xl shadow-[#5C732F]/25 -rotate-1 sm:px-10 sm:py-5 lg:px-12 lg:py-6">
                  {/* Coral Red 3.0 Pill */}
                  <span className="absolute -top-3.5 -right-2.5 rounded-full bg-[#E05A47] px-3 py-0.5 font-heading text-sm font-extrabold text-white shadow-md rotate-6 lg:px-4 lg:py-1 lg:text-base">
                    3.0
                  </span>
                  {/* Tiny golden sparkle */}
                  <span className="absolute right-2.5 bottom-2 text-xs text-[#F2C94C] lg:text-sm">
                    ✦
                  </span>

                  <h1 className="font-malayalam text-3xl font-extrabold tracking-tight leading-tight sm:text-4xl lg:text-5xl">
                    <span className="block text-[#F2C94C]">ചായപ്പൊടി</span>
                    <span className="block text-white">ചലഞ്ച്</span>
                  </h1>
                </div>
              </motion.div>

              {/* Primary Pill CTA Button + Desktop Track Button */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.28 }}
                className="flex flex-wrap items-center justify-center gap-3 lg:justify-start"
              >
                <Link href="/donate">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.96 }}
                    className="relative inline-flex items-center justify-center gap-2 rounded-full bg-[#5C732F] px-10 py-3.5 font-malayalam text-lg font-extrabold text-white shadow-lg shadow-[#5C732F]/30 hover:bg-[#4A5D23] transition lg:px-11 lg:py-4"
                  >
                    <motion.span
                      animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0, 0.4] }}
                      transition={{ duration: 2.2, repeat: Infinity }}
                      className="absolute inset-0 rounded-full border-2 border-[#E8B838]"
                    />
                    <span>പങ്കെടുക്കൂ....</span>
                    <ArrowRight className="hidden h-5 w-5 text-[#F2C94C] lg:inline" />
                  </motion.div>
                </Link>

                <Link
                  href="/track"
                  className="hidden lg:inline-flex items-center gap-2 rounded-full border-2 border-[#5C732F]/35 bg-white/90 px-6 py-3.5 font-heading text-sm font-bold text-[#3E4F1E] shadow-sm hover:border-[#5C732F] hover:bg-white transition"
                >
                  <PackageSearch className="h-4 w-4 text-[#5C732F]" />
                  Track Order
                </Link>
              </motion.div>

              {/* Academy Crest & Name */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.36 }}
                className="mt-8 flex items-center justify-center gap-2.5 lg:justify-start"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#5C732F]/40 bg-white/85 text-[#5C732F] shadow-sm">
                  <Coffee className="h-4 w-4" />
                </div>
                <div className="text-left">
                  <p className="font-heading text-[10px] font-extrabold uppercase tracking-wider text-[#3E4F1E] sm:text-xs">
                    Noorul Hidaya Islamic Academy, Pattambi
                  </p>
                  <p className="text-[10px] font-semibold text-[#5C732F] sm:text-xs">
                    Chayappodi Donation Programme
                  </p>
                </div>
              </motion.div>

              {/* Bottom wavy lines (visible on mobile poster) */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0.7 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="mt-7 lg:hidden"
              >
                <WavyDivider />
              </motion.div>
            </div>

            {/* Right Desktop Column: Live Impact + Top 3 Leaderboard Card */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="hidden lg:block lg:col-span-5"
            >
              <div className="rounded-[28px] border border-[#5C732F]/25 bg-white/95 p-6 shadow-2xl shadow-[#5C732F]/10 backdrop-blur-md">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#FBF9EC] p-4 border border-[#5C732F]/15">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#5C732F]">
                      <Coffee className="h-4 w-4" /> Total Donated
                    </div>
                    <p className="mt-1.5 font-heading text-2xl font-extrabold text-[#3E4F1E]">
                      {loading ? (
                        "—"
                      ) : (
                        <AnimatedCounter
                          value={stats.totalKgDonated}
                          decimals={stats.totalKgDonated % 1 !== 0 ? 1 : 0}
                          suffix=" kg"
                        />
                      )}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FBF9EC] p-4 border border-[#5C732F]/15">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#5C732F]">
                      <Users className="h-4 w-4 text-[#E8B838]" /> Contributors
                    </div>
                    <p className="mt-1.5 font-heading text-2xl font-extrabold text-[#3E4F1E]">
                      {loading ? (
                        "—"
                      ) : (
                        <AnimatedCounter value={stats.totalContributors} />
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#3E4F1E]">
                      <Crown className="h-4 w-4 text-[#E8B838]" />
                      Top 3 Contributors
                    </span>
                    <a
                      href="#leaderboard"
                      className="text-xs font-bold text-[#5C732F] hover:underline"
                    >
                      View All Ranks →
                    </a>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {topThree.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-400">
                        Be the first to contribute!
                      </p>
                    ) : (
                      topThree.map((donor, idx) => (
                        <div
                          key={`${donor.name}-hero-${idx}`}
                          className={`flex items-center justify-between rounded-2xl px-4 py-3 ${
                            idx === 0
                              ? "bg-[#5C732F] text-white"
                              : "bg-[#FBF9EC] text-[#3E4F1E] border border-[#5C732F]/15"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                                idx === 0
                                  ? "bg-[#E8B838] text-[#2D3B14]"
                                  : "bg-[#5C732F]/15 text-[#3E4F1E]"
                              }`}
                            >
                              #{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-heading text-sm font-bold">
                                {donor.name}
                              </p>
                              <p
                                className={`truncate text-[11px] ${
                                  idx === 0 ? "text-[#F3EED6]/80" : "text-slate-500"
                                }`}
                              >
                                {donor.place}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`font-heading text-base font-extrabold shrink-0 ${
                              idx === 0 ? "text-[#F2C94C]" : "text-[#5C732F]"
                            }`}
                          >
                            {donor.totalKg} kg
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Subtle scroll cue to view live stats & leaderboard */}
        <div className="relative z-10 flex justify-center pb-1">
          <a
            href="#impact"
            className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-[#5C732F]/75 hover:text-[#3E4F1E] transition"
          >
            <span>View Leaderboard</span>
            <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
          </a>
        </div>
      </section>

      {/* LIVE IMPACT COUNTERS (Donated & Contributors only, no stock) */}
      <section
        id="impact"
        className="border-t border-[#5C732F]/15 bg-[#FBF9EC]/80 px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-2xl">
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <div className="rounded-2xl border border-[#5C732F]/20 bg-white p-4 sm:p-6 text-center shadow-sm">
              <div className="mx-auto mb-2 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-[#5C732F]/10 text-[#5C732F]">
                <Coffee className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <p className="font-heading text-xl font-extrabold text-[#3E4F1E] sm:text-3xl">
                {loading ? (
                  "—"
                ) : (
                  <AnimatedCounter
                    value={stats.totalKgDonated}
                    decimals={stats.totalKgDonated % 1 !== 0 ? 1 : 0}
                    suffix=" kg"
                  />
                )}
              </p>
              <p className="mt-0.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#5C732F]">
                Total kg Donated
              </p>
            </div>

            <div className="rounded-2xl border border-[#5C732F]/20 bg-white p-4 sm:p-6 text-center shadow-sm">
              <div className="mx-auto mb-2 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-[#E8B838]/20 text-[#9A740F]">
                <Users className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <p className="font-heading text-xl font-extrabold text-[#3E4F1E] sm:text-3xl">
                {loading ? "—" : <AnimatedCounter value={stats.totalContributors} />}
              </p>
              <p className="mt-0.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#5C732F]">
                Total Contributors
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TOP CONTRIBUTORS LEADERBOARD */}
      <section id="leaderboard" className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5C732F]/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#3E4F1E]">
            <Award className="h-3.5 w-3.5 text-[#E8B838]" />
            Community Champions
          </span>
          <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#3E4F1E] sm:text-3xl">
            Top Contributors Leaderboard
          </h2>
        </motion.div>

        {leaderboard.length === 0 && !loading ? (
          <div className="mt-8 rounded-3xl border border-[#5C732F]/20 bg-white p-8 text-center shadow-sm">
            <p className="text-sm text-[#4A5D23]">
              Be the first contributor to appear on the leaderboard!
            </p>
            <Link
              href="/donate"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#5C732F] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#4A5D23]"
            >
              Donate Now <ArrowRight className="h-4 w-4 text-[#F2C94C]" />
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
              {topThree[1] && (
                <div className="order-2 md:order-1 rounded-3xl border border-[#5C732F]/20 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1 text-slate-700 font-heading font-extrabold text-xs">
                      2nd Place
                    </span>
                    <Medal className="h-6 w-6 text-slate-400" />
                  </div>
                  <h3 className="mt-3 font-heading text-base font-bold text-[#3E4F1E] truncate">
                    {topThree[1].name}
                  </h3>
                  <p className="text-xs text-slate-500">{topThree[1].place}</p>
                  <div className="mt-3 flex items-baseline justify-between border-t border-slate-100 pt-2.5">
                    <span className="text-xs text-slate-500">Quantity</span>
                    <span className="font-heading text-xl font-extrabold text-[#5C732F]">
                      {topThree[1].totalKg} kg
                    </span>
                  </div>
                </div>
              )}

              {topThree[0] && (
                <div className="order-1 md:order-2 relative rounded-3xl border-2 border-[#E8B838] bg-[#5C732F] p-6 text-white shadow-lg">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#E8B838] px-3.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#2D3B14]">
                    1st Place • Top Donor
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-xl bg-[#E8B838] px-2.5 py-1 text-[#2D3B14] font-heading text-xs font-extrabold">
                      #1
                    </span>
                    <Crown className="h-7 w-7 text-[#F2C94C]" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-white truncate">
                    {topThree[0].name}
                  </h3>
                  <p className="text-xs text-[#F3EED6]/80">{topThree[0].place}</p>
                  <div className="mt-4 flex items-baseline justify-between border-t border-white/15 pt-3">
                    <span className="text-xs text-[#F3EED6]/80">Quantity</span>
                    <span className="font-heading text-2xl font-extrabold text-[#F2C94C]">
                      {topThree[0].totalKg} kg
                    </span>
                  </div>
                </div>
              )}

              {topThree[2] && (
                <div className="order-3 rounded-3xl border border-[#E8B838]/40 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-2.5 py-1 text-amber-700 font-heading font-extrabold text-xs">
                      3rd Place
                    </span>
                    <Medal className="h-6 w-6 text-amber-600" />
                  </div>
                  <h3 className="mt-3 font-heading text-base font-bold text-[#3E4F1E] truncate">
                    {topThree[2].name}
                  </h3>
                  <p className="text-xs text-slate-500">{topThree[2].place}</p>
                  <div className="mt-3 flex items-baseline justify-between border-t border-slate-100 pt-2.5">
                    <span className="text-xs text-slate-500">Quantity</span>
                    <span className="font-heading text-xl font-extrabold text-[#5C732F]">
                      {topThree[2].totalKg} kg
                    </span>
                  </div>
                </div>
              )}
            </div>

            {restList.length > 0 && (
              <div className="mt-6 overflow-hidden rounded-3xl border border-[#5C732F]/20 bg-white shadow-sm">
                <div className="divide-y divide-slate-100">
                  {restList.map((donor, idx) => (
                    <div
                      key={`${donor.name}-${idx}`}
                      className="flex items-center justify-between px-5 py-3.5"
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5C732F]/10 text-xs font-bold text-[#3E4F1E]">
                          #{idx + 4}
                        </span>
                        <div>
                          <p className="font-heading text-sm font-bold text-[#3E4F1E]">
                            {donor.name}
                          </p>
                          <p className="text-xs text-slate-500">{donor.place}</p>
                        </div>
                      </div>
                      <p className="font-heading text-sm font-bold text-[#5C732F]">
                        {donor.totalKg} kg
                      </p>
                    </div>
                  ))}
                </div>
                {hasMoreRanks && (
                  <div className="border-t border-slate-100 bg-[#FBF9EC]/60 p-4 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleRanks((v) => v + 50)}
                      className="rounded-full bg-[#5C732F] px-6 py-2 font-heading text-xs font-bold text-white shadow hover:bg-[#4A5D23] transition"
                    >
                      Show More Ranks ({leaderboard.length - (3 + visibleRanks)} remaining)
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
