"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Award,
  Coffee,
  Crown,
  HeartHandshake,
  Medal,
  PackageCheck,
  PackageSearch,
  Sparkles,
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

export default function HomePage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.4]);

  const [stats, setStats] = useState<ImpactStats>({
    totalKgDonated: 0,
    totalContributors: 0,
    currentStockKg: 0,
    totalOrders: 0,
    totalCollectedAmount: 0,
    pendingAmount: 0,
  });
  const [leaderboard, setLeaderboard] = useState<ContributorRank[]>([]);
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
  const restList = leaderboard.slice(3, 10);

  return (
    <div className="flex flex-col">
      {/* HERO SECTION MATCHING THE CHAYAPPODI CHALLENGE 3.0 POSTER */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-[#5C732F]/15 hex-pattern"
      >
        <TeaParticles />

        {/* Soft golden radial arcs matching poster */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#E8B838]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#E8B838]/20 blur-3xl"
          aria-hidden="true"
        />

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
        >
          <div className="mx-auto max-w-3xl text-center">
            {/* Wavy decorative line */}
            <motion.div
              initial={{ opacity: 0, scaleX: 0.6 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.6 }}
              className="mx-auto mb-5 flex items-center justify-center gap-2 text-[#5C732F]/60"
            >
              <span className="h-0.5 w-16 rounded-full bg-[#5C732F]/30" />
              <Sparkles className="h-4 w-4 text-[#E8B838]" />
              <span className="h-0.5 w-16 rounded-full bg-[#5C732F]/30" />
            </motion.div>

            {/* Malayalam Tagline from Poster */}
            <motion.p
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-sm font-semibold text-[#4A5D23] sm:text-base"
            >
              പ്രഭാതങ്ങൾക്ക് ഉണർവേകാൻ.. നൂറുൽ ഹിദായക്ക് കരുത്തേകാൻ...
            </motion.p>

            {/* Poster Badge Title */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="relative mx-auto mt-6 inline-block"
            >
              <span className="block font-heading text-lg font-extrabold text-[#3E4F1E] sm:text-xl">
                നൂറുൽ ഹിദായ
              </span>
              <div className="relative mt-2 inline-block rounded-2xl bg-[#5C732F] px-8 py-4 text-white shadow-xl shadow-[#5C732F]/25 -rotate-1">
                <span className="absolute -top-3 -right-3 rounded-full bg-[#E05A47] px-3 py-1 font-heading text-sm font-extrabold text-white shadow-md rotate-6">
                  3.0
                </span>
                <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-5xl">
                  <span className="text-[#F2C94C]">ചായപ്പൊടി</span>{" "}
                  <span className="text-white">ചലഞ്ച്</span>
                </h1>
              </div>
              <p className="mt-4 font-heading text-sm font-bold uppercase tracking-widest text-[#5C732F]">
                Noorul Hidaya Chayappodi Challenge 3.0 • Pattambi
              </p>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mx-auto mt-5 max-w-2xl text-sm text-[#4A5D23] sm:text-base leading-relaxed"
            >
              Join our community tea powder drive. Order freshly packed{" "}
              <strong>1 kg</strong> &amp; <strong>0.5 kg</strong> pouches or
              contribute via Care Of (C/O) with instant UPI or Pay Later.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row"
            >
              <Link href="/donate" className="w-full sm:w-auto">
                <motion.div
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="relative inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#5C732F] px-9 py-4 font-heading text-base font-bold text-white shadow-xl shadow-[#5C732F]/30 hover:bg-[#4A5D23] sm:w-auto transition"
                >
                  <motion.span
                    animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0, 0.45] }}
                    transition={{ duration: 2.2, repeat: Infinity }}
                    className="absolute inset-0 rounded-full border-2 border-[#E8B838]"
                  />
                  <HeartHandshake className="h-5 w-5 text-[#F2C94C]" />
                  <span>പങ്കെടുക്കൂ.... Click to Donate</span>
                  <ArrowRight className="h-5 w-5 text-[#F2C94C]" />
                </motion.div>
              </Link>

              <Link href="/track" className="w-full sm:w-auto">
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border-2 border-[#5C732F]/35 bg-white/90 px-7 py-3.5 font-heading text-base font-bold text-[#3E4F1E] shadow-sm backdrop-blur-md transition hover:border-[#5C732F] hover:bg-white sm:w-auto"
                >
                  <PackageSearch className="h-5 w-5 text-[#5C732F]" />
                  <span>Track Your Order</span>
                </motion.div>
              </Link>
            </motion.div>
          </div>

          {/* LIVE IMPACT COUNTERS */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mx-auto mt-14 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <div className="rounded-3xl border border-[#5C732F]/20 bg-white/90 p-6 text-center shadow-md backdrop-blur-sm">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#5C732F]/10 text-[#5C732F]">
                <Coffee className="h-5 w-5" />
              </div>
              <p className="font-heading text-3xl font-extrabold text-[#3E4F1E] sm:text-4xl">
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
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#5C732F]">
                Total kg Donated
              </p>
            </div>

            <div className="rounded-3xl border border-[#5C732F]/20 bg-white/90 p-6 text-center shadow-md backdrop-blur-sm">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8B838]/20 text-[#9A740F]">
                <Users className="h-5 w-5" />
              </div>
              <p className="font-heading text-3xl font-extrabold text-[#3E4F1E] sm:text-4xl">
                {loading ? "—" : <AnimatedCounter value={stats.totalContributors} />}
              </p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#5C732F]">
                Total Contributors
              </p>
            </div>

            <div className="rounded-3xl border border-[#5C732F]/20 bg-white/90 p-6 text-center shadow-md backdrop-blur-sm">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#5C732F]/10 text-[#5C732F]">
                <PackageCheck className="h-5 w-5" />
              </div>
              <p className="font-heading text-3xl font-extrabold text-[#3E4F1E] sm:text-4xl">
                {loading ? (
                  "—"
                ) : (
                  <AnimatedCounter
                    value={stats.currentStockKg}
                    decimals={stats.currentStockKg % 1 !== 0 ? 1 : 0}
                    suffix=" kg"
                  />
                )}
              </p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#5C732F]">
                Current Stock Available
              </p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* TOP CONTRIBUTORS LEADERBOARD */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5C732F]/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#3E4F1E]">
            <Award className="h-3.5 w-3.5 text-[#E8B838]" />
            Community Champions
          </span>
          <h2 className="mt-3 font-heading text-3xl font-extrabold text-[#3E4F1E] sm:text-4xl">
            Top Contributors Leaderboard
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#4A5D23]/80">
            Celebrating our leading supporters ranked by total tea powder
            quantity (kg) contributed.
          </p>
        </motion.div>

        {leaderboard.length === 0 && !loading ? (
          <div className="mt-10 rounded-3xl border border-[#5C732F]/20 bg-white p-10 text-center shadow-sm">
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
            {/* Podium for Top 3 */}
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 md:items-end">
              {/* #2 Silver */}
              {topThree[1] && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                  className="order-2 md:order-1 rounded-3xl border border-[#5C732F]/20 bg-white p-6 shadow-md hover:shadow-xl transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 font-heading font-bold">
                      #2
                    </span>
                    <Medal className="h-7 w-7 text-slate-400" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-[#3E4F1E] truncate">
                    {topThree[1].name}
                  </h3>
                  <p className="text-xs text-slate-500">{topThree[1].place}</p>
                  <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-medium text-slate-500">
                      Total Contributed
                    </span>
                    <span className="font-heading text-2xl font-extrabold text-[#5C732F]">
                      {topThree[1].totalKg} kg
                    </span>
                  </div>
                </motion.div>
              )}

              {/* #1 Gold / Olive */}
              {topThree[0] && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="order-1 md:order-2 relative rounded-3xl border-2 border-[#E8B838] bg-[#5C732F] p-7 text-white shadow-xl shadow-[#5C732F]/25"
                >
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#E8B838] px-4 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#2D3B14] shadow">
                    Top Donor
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8B838] text-[#2D3B14] font-heading text-lg font-extrabold">
                      #1
                    </span>
                    <Crown className="h-8 w-8 text-[#F2C94C]" />
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-bold text-white truncate">
                    {topThree[0].name}
                  </h3>
                  <p className="text-xs text-[#F3EED6]/80">{topThree[0].place}</p>
                  <div className="mt-5 flex items-baseline justify-between border-t border-white/15 pt-4">
                    <span className="text-xs font-medium text-[#F3EED6]/80">
                      Total Contributed
                    </span>
                    <span className="font-heading text-3xl font-extrabold text-[#F2C94C]">
                      {topThree[0].totalKg} kg
                    </span>
                  </div>
                </motion.div>
              )}

              {/* #3 Bronze */}
              {topThree[2] && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="order-3 rounded-3xl border border-[#E8B838]/40 bg-white p-6 shadow-md hover:shadow-xl transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 font-heading font-bold">
                      #3
                    </span>
                    <Medal className="h-7 w-7 text-amber-600" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-[#3E4F1E] truncate">
                    {topThree[2].name}
                  </h3>
                  <p className="text-xs text-slate-500">{topThree[2].place}</p>
                  <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-medium text-slate-500">
                      Total Contributed
                    </span>
                    <span className="font-heading text-2xl font-extrabold text-[#5C732F]">
                      {topThree[2].totalKg} kg
                    </span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Remaining Ranked List */}
            {restList.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mt-8 overflow-hidden rounded-3xl border border-[#5C732F]/20 bg-white shadow-sm"
              >
                <div className="divide-y divide-slate-100">
                  {restList.map((donor, idx) => (
                    <div
                      key={`${donor.name}-${idx}`}
                      className="flex items-center justify-between px-5 py-4 hover:bg-[#FBF9EC] transition"
                    >
                      <div className="flex items-center gap-4">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5C732F]/10 text-xs font-bold text-[#3E4F1E]">
                          #{idx + 4}
                        </span>
                        <div>
                          <p className="font-heading text-sm font-bold text-[#3E4F1E]">
                            {donor.name}
                          </p>
                          <p className="text-xs text-slate-500">{donor.place}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-heading text-base font-bold text-[#5C732F]">
                          {donor.totalKg} kg
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {donor.ordersCount}{" "}
                          {donor.ordersCount === 1 ? "order" : "orders"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
