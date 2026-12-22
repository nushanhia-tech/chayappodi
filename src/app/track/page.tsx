"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Package,
  PackageCheck,
  Search,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { trackOrders } from "@/lib/data";
import type { Order } from "@/types/database";

function getTimelineSteps(order: Order) {
  const paymentDone = order.payment_status === "verified";
  const paymentRejected = order.payment_status === "rejected";
  const statusRank: Record<Order["order_status"], number> = {
    received: 1,
    packed: 2,
    shipped: 3,
    delivered: 4,
  };
  const rank = statusRank[order.order_status];

  return [
    {
      label: "Order Received",
      done: true,
      icon: Package,
    },
    {
      label: paymentRejected
        ? "Payment Not Received"
        : paymentDone
        ? "Payment Verified"
        : order.utr_number === "PAY_LATER"
        ? "Pay Later (Pending)"
        : "Pending Verification",
      done: paymentDone,
      rejected: paymentRejected,
      icon: paymentRejected ? XCircle : paymentDone ? ShieldCheck : Clock,
    },
    {
      label: "Packed",
      done: rank >= 2,
      icon: PackageCheck,
    },
    {
      label: "Shipped",
      done: rank >= 3,
      icon: Truck,
    },
    {
      label: "Delivered",
      done: rank >= 4,
      icon: CheckCircle2,
    },
  ];
}

function TrackContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [query, setQuery] = useState(initialCode);
  const [results, setResults] = useState<Order[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function runSearch(q: string) {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const found = await trackOrders(q);
      setResults(found);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!initialCode) return;
    let active = true;
    async function loadInitial() {
      const found = await trackOrders(initialCode);
      if (active) {
        setResults(found);
        setSearched(true);
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, [initialCode]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="font-heading text-3xl font-extrabold text-[#3E4F1E] sm:text-4xl">
          Track Your Chayappodi Order
        </h1>
        <p className="mt-2 text-sm text-[#4A5D23]">
          Enter your Order ID (e.g.{" "}
          <span className="font-mono font-semibold">CHY-2026-1042</span>) or
          your 10-digit Phone Number.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query);
          }}
          className="mx-auto mt-7 flex max-w-xl flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5C732F]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Order ID or Phone Number..."
              className="w-full rounded-full border border-[#5C732F]/35 bg-white py-3 pl-12 pr-4 text-base sm:text-sm text-[#2D3B14] shadow-sm outline-none focus:border-[#5C732F] focus:ring-2 focus:ring-[#E8B838]/35"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-[#5C732F] px-8 py-3.5 font-heading text-sm font-bold text-white shadow-md hover:bg-[#4A5D23] disabled:opacity-60 transition"
          >
            {loading ? "Searching..." : "Track Order"}
          </button>
        </form>
      </motion.div>

      <div className="mt-10 space-y-6">
        {searched && results.length === 0 && (
          <div className="rounded-3xl border border-[#5C732F]/20 bg-white p-10 text-center shadow-sm">
            <p className="font-heading text-base font-bold text-[#3E4F1E]">
              No matching orders found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Please double-check your Order ID or 10-digit Phone Number.
            </p>
          </div>
        )}

        {results.map((order, idx) => {
          const steps = getTimelineSteps(order);
          return (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="rounded-3xl border border-[#5C732F]/25 bg-white p-6 shadow-md sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#5C732F]">
                    Order ID
                  </span>
                  <h2 className="font-heading text-xl font-extrabold text-[#3E4F1E]">
                    {order.order_code}
                  </h2>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">
                    Placed on{" "}
                    {new Date(order.created_at).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <span className="font-heading text-lg font-bold text-[#5C732F]">
                    ₹{order.total_amount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Progress Timeline */}
              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-5">
                {steps.map((step, sIdx) => {
                  const Icon = step.icon;
                  return (
                    <motion.div
                      key={step.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: sIdx * 0.08 }}
                      className={`relative flex flex-row items-center gap-3 rounded-2xl border p-3.5 sm:flex-col sm:text-center ${
                        step.rejected
                          ? "border-rose-200 bg-rose-50 text-rose-700"
                          : step.done
                          ? "border-[#5C732F] bg-[#5C732F] text-white shadow-md"
                          : "border-[#5C732F]/20 bg-[#FBF9EC] text-[#4A5D23]/60"
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          step.rejected
                            ? "bg-rose-100 text-rose-600"
                            : step.done
                            ? "bg-[#E8B838] text-[#2D3B14]"
                            : "bg-[#5C732F]/10 text-[#5C732F]"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-bold leading-tight">
                        {step.label}
                      </span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Order Summary */}
              <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-[#FBF9EC] p-4 text-xs sm:grid-cols-4">
                <div>
                  <span className="text-slate-400 block">Contributor</span>
                  <span className="font-bold text-[#3E4F1E]">{order.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Quantity</span>
                  <span className="font-bold text-[#3E4F1E]">
                    {order.total_kg} kg ({order.qty_1kg}×1kg,{" "}
                    {order.qty_half_kg}×0.5kg)
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Place</span>
                  <span className="font-bold text-[#3E4F1E]">
                    {order.place}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Care Of (C/O)</span>
                  <span className="font-bold text-[#3E4F1E]">
                    {order.is_care_of && order.care_of_name
                      ? order.care_of_name
                      : "Direct"}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[#4A5D23]">
          Loading order tracker...
        </div>
      }
    >
      <TrackContent />
    </Suspense>
  );
}
