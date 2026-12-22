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
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.35]);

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
      {/* HERO SECTION */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-gradient-to-br from-[#071426] via-[#0B1F3A] to-[#132F54] text-white"
      >
        <TeaParticles />

        {/* Subtle radial gold glow */}
        <div
          className="pointer-events-none absolute -top-32 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[#D4AF37]/15 blur-3xl"
          aria-hidden="true"
        />

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
        >
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#D4AF37] backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Chayappodi Donation Programme
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.12]"
            >
              Every Cup of{" "}
              <span className="bg-gradient-to-r from-[#D4AF37] via-[#F3E3A2] to-[#D4AF37] bg-clip-text text-transparent">
                Chayappodi
              </span>{" "}
              Brews Hope
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mx-auto mt-6 max-w-2xl text-base text-slate-300 sm:text-lg leading-relaxed"
            >
              Join hands in our community tea powder drive. Order freshly
              packed 1 kg &amp; 0.5 kg pouches for your home or contribute
              through Care Of (C/O) — every packet fuels nourishment and
              collective good.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
            >
              <Link href="/donate" className="w-full sm:w-auto">
                <motion.div
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="relative inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#e5c453] to-[#D4AF37] px-8 py-4 font-heading text-base font-bold text-[#0B1F3A] shadow-xl shadow-[#D4AF37]/30 sm:w-auto"
                >
                  <motion.span
                    animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2.2, repeat: Infinity }}
                    className="absolute inset-0 rounded-2xl border-2 border-[#D4AF37]"
                  />
                  <HeartHandshake className="h-5 w-5" />
                  <span>Click to Donate</span>
                  <ArrowRight className="h-5 w-5" />
                </motion.div>
              </Link>

              <Link href="/track" className="w-full sm:w-auto">
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl border border-white/25 bg-white/10 px-7 py-4 font-heading text-base font-semibold text-white backdrop-blur-md transition hover:border-[#D4AF37]/60 hover:bg-white/15 sm:w-auto"
                >
                  <PackageSearch className="h-5 w-5 text-[#D4AF37]" />
                  <span>Track Your Order</span>
                </motion.div>
              </Link>
            </motion.div>
          </div>

          {/* LIVE IMPACT COUNTERS */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 text-center backdrop-blur-md shadow-lg">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4AF37]/20 text-[#D4AF37]">
                <Coffee className="h-5 w-5" />
              </div>
              <p className="font-heading text-3xl font-extrabold text-white sm:text-4xl">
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
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                Total kg Donated
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 text-center backdrop-blur-md shadow-lg">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4AF37]/20 text-[#D4AF37]">
                <Users className="h-5 w-5" />
              </div>
              <p className="font-heading text-3xl font-extrabold text-white sm:text-4xl">
                {loading ? "—" : <AnimatedCounter value={stats.totalContributors} />}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                Total Contributors
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 text-center backdrop-blur-md shadow-lg">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4AF37]/20 text-[#D4AF37]">
                <PackageCheck className="h-5 w-5" />
              </div>
              <p className="font-heading text-3xl font-extrabold text-white sm:text-4xl">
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
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A]/5 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#0B1F3A]">
            <Award className="h-3.5 w-3.5 text-[#D4AF37]" />
            Community Champions
          </span>
          <h2 className="mt-3 font-heading text-3xl font-extrabold text-[#0B1F3A] sm:text-4xl">
            Top Contributors Leaderboard
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
            Celebrating our leading supporters ranked by total tea powder
            quantity (kg) contributed.
          </p>
        </motion.div>

        {leaderboard.length === 0 && !loading ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="text-sm text-slate-500">
              Be the first contributor to appear on the leaderboard!
            </p>
            <Link
              href="/donate"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#132F54]"
            >
              Donate Now <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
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
                  className="order-2 md:order-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-md hover:shadow-xl transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 font-heading font-bold">
                      #2
                    </span>
                    <Medal className="h-7 w-7 text-slate-400" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-[#0B1F3A] truncate">
                    {topThree[1].name}
                  </h3>
                  <p className="text-xs text-slate-500">{topThree[1].place}</p>
                  <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-medium text-slate-500">
                      Total Contributed
                    </span>
                    <span className="font-heading text-2xl font-extrabold text-[#0B1F3A]">
                      {topThree[1].totalKg} kg
                    </span>
                  </div>
                </motion.div>
              )}

              {/* #1 Gold */}
              {topThree[0] && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="order-1 md:order-2 relative rounded-2xl border-2 border-[#D4AF37] bg-gradient-to-b from-[#0B1F3A] to-[#132F54] p-7 text-white shadow-xl shadow-[#0B1F3A]/20"
                >
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#D4AF37] px-3.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0B1F3A] shadow">
                    Top Donor
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4AF37] text-[#0B1F3A] font-heading text-lg font-extrabold">
                      #1
                    </span>
                    <Crown className="h-8 w-8 text-[#D4AF37]" />
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-bold text-white truncate">
                    {topThree[0].name}
                  </h3>
                  <p className="text-xs text-slate-300">{topThree[0].place}</p>
                  <div className="mt-5 flex items-baseline justify-between border-t border-white/15 pt-4">
                    <span className="text-xs font-medium text-slate-300">
                      Total Contributed
                    </span>
                    <span className="font-heading text-3xl font-extrabold text-[#D4AF37]">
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
                  className="order-3 rounded-2xl border border-amber-200/80 bg-white p-6 shadow-md hover:shadow-xl transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 font-heading font-bold">
                      #3
                    </span>
                    <Medal className="h-7 w-7 text-amber-600" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-[#0B1F3A] truncate">
                    {topThree[2].name}
                  </h3>
                  <p className="text-xs text-slate-500">{topThree[2].place}</p>
                  <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-medium text-slate-500">
                      Total Contributed
                    </span>
                    <span className="font-heading text-2xl font-extrabold text-[#0B1F3A]">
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
                className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="divide-y divide-slate-100">
                  {restList.map((donor, idx) => (
                    <div
                      key={`${donor.name}-${idx}`}
                      className="flex items-center justify-between px-5 py-4 hover:bg-slate-50/80 transition"
                    >
                      <div className="flex items-center gap-4">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1F3A]/5 text-xs font-bold text-[#0B1F3A]">
                          #{idx + 4}
                        </span>
                        <div>
                          <p className="font-heading text-sm font-bold text-[#0B1F3A]">
                            {donor.name}
                          </p>
                          <p className="text-xs text-slate-500">{donor.place}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-heading text-base font-bold text-[#0B1F3A]">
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
