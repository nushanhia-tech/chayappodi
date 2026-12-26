"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  ClipboardList,
  Clock,
  Coffee,
  Crown,
  Download,
  Eye,
  FileSpreadsheet,
  Gift,
  IndianRupee,
  LayoutGrid,
  Lock,
  LogOut,
  Package,
  PackageCheck,
  PlusCircle,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  X,
} from "lucide-react";
import {
  addStockLog,
  computeCareOfLeaderboard,
  computeContributorLeaderboard,
  computeImpactStats,
  deleteOrder,
  fetchOrders,
  fetchSettings,
  fetchStockLogs,
  removeAllData,
  updateOrderStatus,
  updateSettings,
  uploadMediaFile,
} from "@/lib/data";
import { exportReportCsv, exportReportPdf, type ReportType } from "@/lib/reports";
import type {
  AppSettings,
  Order,
  OrderStatus,
  PaymentStatus,
  StockLog,
} from "@/types/database";

type AdminTab = "dashboard" | "reports" | "rewards" | "orders" | "stock" | "settings";

const REPORT_CARDS: {
  type: ReportType;
  title: string;
  desc: string;
}[] = [
  {
    type: "phone",
    title: "Phone Number-wise Report",
    desc: "Grouped & sorted by phone number with order counts and total amount.",
  },
  {
    type: "name",
    title: "Name-wise Report",
    desc: "Donor-wise breakdown with 1kg/0.5kg quantities and total amount.",
  },
  {
    type: "all_orders",
    title: "All Orders Report with Amount",
    desc: "Complete master sheet with dates, UTR numbers, statuses, and amounts.",
  },
  {
    type: "care_of",
    title: "C/O-wise Leaderboard Report",
    desc: "Summary of each Care Of person's orders, kg, verified & pending amounts.",
  },
  {
    type: "leaderboard",
    title: "Donor Leaderboard Rank List",
    desc: "Ranked list of all contributors (#1, #2, #3...) by total quantity (kg) and amount.",
  },
  {
    type: "financial",
    title: "Total Financial Report",
    desc: "Total revenue collected, pending payments, total kg sold, stock & restock history.",
  },
];

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Change password form
  const [currentPinInput, setCurrentPinInput] = useState("");
  const [newPinInput, setNewPinInput] = useState("");
  const [confirmPinInput, setConfirmPinInput] = useState("");
  const [pinChangeMsg, setPinChangeMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [savingPin, setSavingPin] = useState(false);

  const [tab, setTab] = useState<AdminTab | null>(null);
  const [rewardsSubTab, setRewardsSubTab] = useState<"donors" | "care_of">("donors");
  const [orders, setOrders] = useState<Order[]>([]);
  const [stockLogs, setStockLogs] = useState<StockLog[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Restock form
  const [restockKg, setRestockKg] = useState("");
  const [restockNote, setRestockNote] = useState("");
  const [savingStock, setSavingStock] = useState(false);

  // Settings form
  const [price1kg, setPrice1kg] = useState("");
  const [priceHalfKg, setPriceHalfKg] = useState("");
  const [upiId, setUpiId] = useState("");
  const [merchantName, setMerchantName] = useState("");
  const [carouselImages, setCarouselImages] = useState<string[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState("");
  const [actionError, setActionError] = useState("");
  const [confirmRemoveAll, setConfirmRemoveAll] = useState(false);
  const [removingAll, setRemovingAll] = useState(false);

  // Order filters & screenshot modal
  const [searchTerm, setSearchTerm] = useState("");
  const [payFilter, setPayFilter] = useState<string>("all");
  const [orderFilter, setOrderFilter] = useState<string>("all");
  const [orderPage, setOrderPage] = useState(1);
  const ORDERS_PER_PAGE = 50;
  const [previewScreenshot, setPreviewScreenshot] = useState<string | null>(
    null
  );

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    setActionError("");
    try {
      const [o, s, st] = await Promise.all([
        fetchOrders(),
        fetchStockLogs(),
        fetchSettings(),
      ]);
      setOrders(o);
      setStockLogs(s);
      setSettings(st);
      setPrice1kg(String(st.price_1kg));
      setPriceHalfKg(String(st.price_half_kg));
      setUpiId(st.upi_id);
      setMerchantName(st.merchant_name);
      setCarouselImages(st.carousel_images);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to load programme data."
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function checkAuth() {
      try {
        const pinOk =
          typeof window !== "undefined" &&
          window.sessionStorage.getItem("chayappodi_admin") === "1";
        if (pinOk) {
          await Promise.resolve();
          if (active) setAuthenticated(true);
        }
      } catch {
        // Ignore storage restrictions in mobile in-app browsers
      }
    }
    checkAuth();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadAll();
    });
    return () => {
      active = false;
    };
  }, [authenticated, loadAll]);

  async function getActiveAdminPin(): Promise<string> {
    try {
      const st = await Promise.race([
        fetchSettings(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000)),
      ]);
      if (st?.admin_pin) return st.admin_pin;
    } catch {
      // ignore network/timeout errors and fall back
    }
    try {
      if (typeof window !== "undefined") {
        const localPin = window.localStorage.getItem("chayappodi_admin_pin");
        if (localPin) return localPin;
      }
    } catch {
      // ignore storage restrictions
    }
    return process.env.NEXT_PUBLIC_ADMIN_PIN || "2026";
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const expected = await getActiveAdminPin();
      if (pin.trim() !== expected) {
        setAuthError("Invalid Admin Password / PIN.");
        return;
      }
      try {
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem("chayappodi_admin", "1");
        }
      } catch {
        // Ignore storage restrictions in mobile in-app browsers
      }
      setAuthenticated(true);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Unable to sign in. Please try again."
      );
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleChangePin(e: React.FormEvent) {
    e.preventDefault();
    setPinChangeMsg(null);
    const expected = await getActiveAdminPin();
    if (currentPinInput.trim() !== expected) {
      setPinChangeMsg({ type: "err", text: "Current password is incorrect." });
      return;
    }
    if (newPinInput.trim().length < 4) {
      setPinChangeMsg({
        type: "err",
        text: "New password must be at least 4 characters.",
      });
      return;
    }
    if (newPinInput.trim() !== confirmPinInput.trim()) {
      setPinChangeMsg({
        type: "err",
        text: "New password and confirmation do not match.",
      });
      return;
    }
    setSavingPin(true);
    try {
      const nextPin = newPinInput.trim();
      if (typeof window !== "undefined") {
        localStorage.setItem("chayappodi_admin_pin", nextPin);
      }
      const updated = await updateSettings({ admin_pin: nextPin });
      setSettings(updated);
      setCurrentPinInput("");
      setNewPinInput("");
      setConfirmPinInput("");
      setPinChangeMsg({
        type: "ok",
        text: "Admin password updated successfully!",
      });
    } catch (err) {
      setPinChangeMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to update password.",
      });
    } finally {
      setSavingPin(false);
    }
  }

  async function handleLogout() {
    try {
      window.sessionStorage.removeItem("chayappodi_admin");
    } catch {
      // ignore
    }
    setAuthenticated(false);
  }

  const stats = useMemo(
    () => computeImpactStats(orders, stockLogs),
    [orders, stockLogs]
  );
  const careOfList = useMemo(() => computeCareOfLeaderboard(orders), [orders]);
  const donorLeaderboard = useMemo(
    () => computeContributorLeaderboard(orders),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((o) => {
      if (payFilter !== "all" && o.payment_status !== payFilter) return false;
      if (orderFilter !== "all" && o.order_status !== orderFilter) return false;
      if (!q) return true;
      return (
        o.order_code.toLowerCase().includes(q) ||
        o.name.toLowerCase().includes(q) ||
        o.phone.includes(q) ||
        o.place.toLowerCase().includes(q) ||
        (o.utr_number || "").toLowerCase().includes(q) ||
        (o.care_of_name || "").toLowerCase().includes(q)
      );
    });
  }, [orders, searchTerm, payFilter, orderFilter]);

  const totalOrderPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ORDERS_PER_PAGE)
  );
  const safeOrderPage = Math.min(orderPage, totalOrderPages);
  const paginatedOrders = useMemo(() => {
    const start = (safeOrderPage - 1) * ORDERS_PER_PAGE;
    return filteredOrders.slice(start, start + ORDERS_PER_PAGE);
  }, [filteredOrders, safeOrderPage]);

  async function handleRestock(e: React.FormEvent) {
    e.preventDefault();
    const kg = parseFloat(restockKg);
    if (isNaN(kg) || kg <= 0) return;
    setSavingStock(true);
    setActionError("");
    try {
      const created = await addStockLog(
        kg,
        "restock",
        restockNote.trim() || "Manual Restock"
      );
      setStockLogs((prev) => [created, ...prev]);
      setRestockKg("");
      setRestockNote("");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to add stock."
      );
    } finally {
      setSavingStock(false);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSavedMsg("");
    setActionError("");
    try {
      const updated = await updateSettings({
        price_1kg: Number(price1kg) || 500,
        price_half_kg: Number(priceHalfKg) || 260,
        upi_id: upiId.trim(),
        merchant_name: merchantName.trim(),
        carousel_images: carouselImages,
      });
      setSettings(updated);
      setPrice1kg(String(updated.price_1kg));
      setPriceHalfKg(String(updated.price_half_kg));
      setUpiId(updated.upi_id);
      setMerchantName(updated.merchant_name);
      setCarouselImages(updated.carousel_images);
      setSettingsSavedMsg("Settings saved successfully!");
      setTimeout(() => setSettingsSavedMsg(""), 3500);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to save settings."
      );
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleUploadCarouselPhoto(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setActionError("");
    try {
      const url = await uploadMediaFile(file, "carousel");
      setCarouselImages((prev) => [...prev, url]);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to upload photo."
      );
    }
  }

  function moveCarouselImage(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= carouselImages.length) return;
    const copy = [...carouselImages];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setCarouselImages(copy);
  }

  async function handleOrderUpdate(
    id: string,
    updates: { payment_status?: PaymentStatus; order_status?: OrderStatus }
  ) {
    setActionError("");
    try {
      const updated = await updateOrderStatus(id, updates);
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update order."
      );
    }
  }

  async function handleDeleteOrder(order: Order) {
    if (
      typeof window !== "undefined" &&
      !window.confirm(
        `Delete order ${order.order_code} (${order.name} - ₹${order.total_amount})?`
      )
    ) {
      return;
    }
    setActionError("");
    try {
      await deleteOrder(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to delete order."
      );
    }
  }

  async function handleRemoveAllData() {
    setRemovingAll(true);
    setActionError("");
    try {
      await removeAllData();
      setOrders([]);
      setStockLogs([]);
      setConfirmRemoveAll(false);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to remove all data."
      );
    } finally {
      setRemovingAll(false);
    }
  }

  if (!authenticated) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full rounded-[28px] border border-[#5C732F]/25 bg-[#FBF9EC] p-8 shadow-xl"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#5C732F] text-[#F2C94C]">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-center font-heading text-2xl font-extrabold text-[#3E4F1E]">
            Admin Portal Login
          </h1>
          <p className="mt-1 text-center text-xs text-slate-500">
            Manage orders, stock, C/O leaderboard &amp; export reports.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#3E4F1E]">
                Admin Password / PIN
              </label>
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter Admin Password / PIN"
                className="w-full rounded-xl border border-[#5C732F]/35 bg-white px-4 py-3 text-base sm:text-sm outline-none focus:border-[#5C732F]"
              />
            </div>

            {authError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-full bg-[#5C732F] py-3.5 font-heading text-sm font-bold text-white shadow-md hover:bg-[#4A5D23] disabled:opacity-60 transition"
            >
              {authLoading ? "Signing in..." : "Sign In to Admin"}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#5C732F]">
            <ShieldCheck className="h-4 w-4 text-[#E8B838]" /> Admin Control Center
          </span>
          <h1 className="font-heading text-2xl font-extrabold text-[#3E4F1E] sm:text-3xl">
            Chayappodi Management Portal
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-full border border-[#5C732F]/25 bg-white px-4 py-2.5 text-xs font-bold text-[#3E4F1E] hover:bg-[#F3EED6] transition"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>

      {actionError && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError("")}
            className="rounded-lg p-1 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {loadingData ? (
        <div className="py-20 text-center text-sm text-slate-500">
          Loading programme data...
        </div>
      ) : tab === null ? (
        /* 6 Animated Olive-Green Launcher Tiles (3x2 on Phone & Desktop) */
        <motion.div
          key="launcher"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-auto mt-10 max-w-3xl"
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-7">
            {(
              [
                { id: "dashboard", label: "Dashboard", icon: LayoutGrid, tilt: -4 },
                { id: "reports", label: "Report", icon: ClipboardList, tilt: 3 },
                { id: "rewards", label: "Rewards", icon: Gift, tilt: -3 },
                { id: "orders", label: "Orders", icon: PackageCheck, tilt: 4 },
                { id: "stock", label: "Stock", icon: TrendingUp, tilt: -4 },
                { id: "settings", label: "Settings", icon: Settings, tilt: 3 },
              ] as const
            ).map((t, index) => {
              const Icon = t.icon;
              return (
                <motion.button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  initial={{ opacity: 0, y: 24, scale: 0.85, rotate: t.tilt * 2 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotate: t.tilt }}
                  whileHover={{ scale: 1.08, rotate: 0, y: -6 }}
                  whileTap={{ scale: 0.93 }}
                  transition={{
                    type: "spring",
                    stiffness: 320,
                    damping: 20,
                    delay: index * 0.05,
                  }}
                  className="group relative flex aspect-square flex-col items-center justify-center gap-2.5 rounded-[24px] sm:rounded-[32px] bg-[#5C732F] p-4 text-white shadow-xl shadow-[#5C732F]/25 hover:bg-[#4A5D23] hover:shadow-2xl transition-colors"
                >
                  <motion.div
                    whileHover={{ rotate: [0, -8, 8, 0] }}
                    transition={{ duration: 0.4 }}
                  >
                    <Icon className="h-8 w-8 sm:h-12 sm:w-12 stroke-[1.8] text-white" />
                  </motion.div>
                  <span className="font-heading text-xs sm:text-base font-bold tracking-wide text-white">
                    {t.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      ) : (
        <div>
          {/* Dedicated Section Top Bar with Back Button */}
          <div className="mt-6 flex items-center justify-between rounded-2xl border border-[#5C732F]/20 bg-white px-4 py-3 shadow-sm">
            <button
              type="button"
              onClick={() => setTab(null)}
              className="inline-flex items-center gap-2 rounded-full bg-[#5C732F] px-4 py-2 font-heading text-xs font-bold text-white shadow hover:bg-[#4A5D23] transition"
            >
              <ArrowLeft className="h-4 w-4 text-[#F2C94C]" />
              Back to Menu
            </button>
            <span className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#3E4F1E]">
              {tab === "dashboard"
                ? "Dashboard"
                : tab === "reports"
                ? "Reports"
                : tab === "rewards"
                ? "Rewards"
                : tab === "orders"
                ? "Orders"
                : tab === "stock"
                ? "Stock"
                : "Settings"}
            </span>
          </div>

          <AnimatePresence mode="wait">
          {/* 1. DASHBOARD */}
          {tab === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mt-6 space-y-6"
            >
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-[#5C732F]/20 bg-white p-4 sm:p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] sm:text-xs font-bold uppercase text-slate-400">
                      Collected (Verified)
                    </span>
                    <IndianRupee className="h-5 w-5 text-emerald-600" />
                  </div>
                  <p className="mt-2 font-heading text-xl sm:text-2xl font-extrabold text-[#3E4F1E]">
                    ₹{stats.totalCollectedAmount.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#5C732F]/20 bg-white p-4 sm:p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] sm:text-xs font-bold uppercase text-slate-400">
                      Pending Verification
                    </span>
                    <Clock className="h-5 w-5 text-amber-500" />
                  </div>
                  <p className="mt-2 font-heading text-xl sm:text-2xl font-extrabold text-[#3E4F1E]">
                    ₹{stats.pendingAmount.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#5C732F]/20 bg-white p-4 sm:p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] sm:text-xs font-bold uppercase text-slate-400">
                      Total Orders
                    </span>
                    <Package className="h-5 w-5 text-[#5C732F]" />
                  </div>
                  <p className="mt-2 font-heading text-xl sm:text-2xl font-extrabold text-[#3E4F1E]">
                    {stats.totalOrders}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#5C732F]/20 bg-white p-4 sm:p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] sm:text-xs font-bold uppercase text-slate-400">
                      Total kg Donated
                    </span>
                    <Coffee className="h-5 w-5 text-[#5C732F]" />
                  </div>
                  <p className="mt-2 font-heading text-xl sm:text-2xl font-extrabold text-[#3E4F1E]">
                    {stats.totalKgDonated} kg
                  </p>
                </div>

                <div className="rounded-2xl border border-[#5C732F]/20 bg-white p-4 sm:p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] sm:text-xs font-bold uppercase text-slate-400">
                      Contributors
                    </span>
                    <Users className="h-5 w-5 text-[#E8B838]" />
                  </div>
                  <p className="mt-2 font-heading text-xl sm:text-2xl font-extrabold text-[#3E4F1E]">
                    {stats.totalContributors}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E8B838]/50 bg-[#5C732F] p-4 sm:p-5 text-white shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] sm:text-xs font-bold uppercase text-[#F2C94C]">
                      Stock Available
                    </span>
                    <CheckCircle2 className="h-5 w-5 text-[#F2C94C]" />
                  </div>
                  <p className="mt-2 font-heading text-xl sm:text-2xl font-extrabold">
                    {stats.currentStockKg} kg
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#5C732F]/20 bg-white p-5 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-base sm:text-lg font-bold text-[#3E4F1E]">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("orders")}
                    className="text-xs font-bold text-[#5C732F] hover:underline"
                  >
                    Manage All Orders →
                  </button>
                </div>
                <div className="mt-4 divide-y divide-slate-100">
                  {orders.slice(0, 5).map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between py-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#3E4F1E]">
                          {o.name}{" "}
                          <span className="font-mono text-[11px] text-slate-400">
                            ({o.order_code})
                          </span>
                        </p>
                        <p className="text-slate-500">
                          {o.place} • {o.total_kg} kg
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#3E4F1E]">
                          ₹{o.total_amount.toLocaleString("en-IN")}
                        </p>
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            o.payment_status === "verified"
                              ? "bg-emerald-50 text-emerald-700"
                              : o.payment_status === "rejected"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {o.payment_status}
                        </span>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && (
                    <p className="py-6 text-center text-xs text-slate-400">
                      No orders recorded yet.
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* 2. STOCK (Restock Management) */}
          {tab === "stock" && (
            <motion.div
              key="stock"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mt-6 space-y-6"
            >
              <div className="rounded-2xl border border-[#E8B838]/50 bg-[#5C732F] p-5 text-white shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#F2C94C]">
                    Current Stock Available
                  </span>
                  <p className="mt-1 font-heading text-3xl font-extrabold">
                    {stats.currentStockKg} kg
                  </p>
                </div>
                <TrendingUp className="h-10 w-10 text-[#F2C94C]" />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="font-heading text-lg font-bold text-[#3E4F1E]">
                  Restock Management
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Add fresh tea powder inventory (kg). Automatically logs
                  history.
                </p>

                <form
                  onSubmit={handleRestock}
                  className="mt-4 flex flex-col gap-3 sm:flex-row"
                >
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    value={restockKg}
                    onChange={(e) => setRestockKg(e.target.value)}
                    placeholder="Restock (kg)"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#5C732F] sm:w-40"
                  />
                  <input
                    type="text"
                    value={restockNote}
                    onChange={(e) => setRestockNote(e.target.value)}
                    placeholder="Batch / Note (optional)"
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#5C732F]"
                  />
                  <button
                    type="submit"
                    disabled={savingStock}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#5C732F] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#4A5D23] transition"
                  >
                    <PlusCircle className="h-4 w-4 text-[#F2C94C]" />
                    Add Stock
                  </button>
                </form>

                <div className="mt-5 max-h-96 overflow-y-auto rounded-xl border border-slate-100">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-3 py-2.5">Date</th>
                        <th className="px-3 py-2.5">Type</th>
                        <th className="px-3 py-2.5">Change</th>
                        <th className="px-3 py-2.5">Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stockLogs.map((log) => (
                        <tr key={log.id}>
                          <td className="px-3 py-2.5 text-slate-500">
                            {new Date(log.created_at).toLocaleDateString(
                              "en-IN"
                            )}
                          </td>
                          <td className="px-3 py-2.5 font-semibold capitalize">
                            {log.type.replace("_", " ")}
                          </td>
                          <td
                            className={`px-3 py-2.5 font-bold ${
                              log.change_kg >= 0
                                ? "text-emerald-600"
                                : "text-rose-600"
                            }`}
                          >
                            {log.change_kg > 0 ? "+" : ""}
                            {log.change_kg} kg
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {log.note || "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* 3. SETTINGS (Programme & UPI, Change Password, Remove All Data) */}
          {tab === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mt-6 space-y-6"
            >
              {settings && (
                <form
                  onSubmit={handleSaveSettings}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
                >
                  <h2 className="font-heading text-lg font-bold text-[#3E4F1E]">
                    Programme &amp; UPI Settings
                  </h2>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                        Price per 1 kg (₹)
                      </label>
                      <input
                        type="number"
                        required
                        value={price1kg}
                        onChange={(e) => setPrice1kg(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#5C732F]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                        Price per 0.5 kg (₹)
                      </label>
                      <input
                        type="number"
                        required
                        value={priceHalfKg}
                        onChange={(e) => setPriceHalfKg(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#5C732F]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                        UPI ID
                      </label>
                      <input
                        type="text"
                        required
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#5C732F]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                        Merchant Name
                      </label>
                      <input
                        type="text"
                        required
                        value={merchantName}
                        onChange={(e) => setMerchantName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#5C732F]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase text-slate-500">
                        Carousel Photos ({carouselImages.length})
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-[#3E4F1E] hover:bg-slate-200 transition">
                        <Upload className="h-3.5 w-3.5" />
                        Upload Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadCarouselPhoto}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                      {carouselImages.map((img, i) => (
                        <div
                          key={`${img}-${i}`}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                        >
                          <span className="truncate font-mono text-slate-600">
                            {img}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveCarouselImage(i, -1)}
                              className="rounded p-1 hover:bg-slate-200"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveCarouselImage(i, 1)}
                              className="rounded p-1 hover:bg-slate-200"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setCarouselImages((prev) =>
                                  prev.filter((_, idx) => idx !== i)
                                )
                              }
                              className="rounded p-1 text-rose-500 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    {settingsSavedMsg ? (
                      <span className="text-xs font-bold text-emerald-600">
                        {settingsSavedMsg}
                      </span>
                    ) : (
                      <span />
                    )}
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="rounded-full bg-[#5C732F] px-6 py-2.5 font-heading text-xs font-bold text-white shadow hover:bg-[#4A5D23] transition"
                    >
                      {savingSettings ? "Saving..." : "Save Settings"}
                    </button>
                  </div>
                </form>
              )}

              {/* Change Admin Password / PIN */}
              <form
                onSubmit={handleChangePin}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h2 className="font-heading text-lg font-bold text-[#3E4F1E]">
                  Change Admin Password / PIN
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Update the password/PIN used to access the Admin Portal.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                      Current Password
                    </label>
                    <input
                      type="password"
                      required
                      value={currentPinInput}
                      onChange={(e) => setCurrentPinInput(e.target.value)}
                      placeholder="Current password"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#5C732F]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={newPinInput}
                      onChange={(e) => setNewPinInput(e.target.value)}
                      placeholder="New password (min 4 chars)"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#5C732F]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPinInput}
                      onChange={(e) => setConfirmPinInput(e.target.value)}
                      placeholder="Confirm password"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#5C732F]"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  {pinChangeMsg ? (
                    <span
                      className={`text-xs font-bold ${
                        pinChangeMsg.type === "ok"
                          ? "text-emerald-600"
                          : "text-rose-600"
                      }`}
                    >
                      {pinChangeMsg.text}
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    disabled={savingPin}
                    className="rounded-full bg-[#5C732F] px-6 py-2.5 font-heading text-xs font-bold text-white shadow hover:bg-[#4A5D23] disabled:opacity-60 transition"
                  >
                    {savingPin ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </form>

              {/* Danger Zone: Remove All Data */}
              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-heading text-base font-bold text-rose-900">
                        Remove All Data
                      </h2>
                      <p className="text-xs text-rose-700">
                        Permanently delete all orders and stock logs to start fresh. Settings &amp; password are kept.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmRemoveAll(true)}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 font-heading text-xs font-bold text-white shadow hover:bg-rose-700 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove All Data
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: ORDER MANAGEMENT */}
          {tab === "orders" && (
            <motion.div
              key="orders"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setOrderPage(1);
                    }}
                    placeholder="Search Order ID, name, phone, UTR, C/O..."
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={payFilter}
                    onChange={(e) => {
                      setPayFilter(e.target.value);
                      setOrderPage(1);
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A]"
                  >
                    <option value="all">All Payments</option>
                    <option value="pending">Pending</option>
                    <option value="verified">Verified</option>
                    <option value="rejected">Not Received</option>
                  </select>
                  <select
                    value={orderFilter}
                    onChange={(e) => {
                      setOrderFilter(e.target.value);
                      setOrderPage(1);
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A]"
                  >
                    <option value="all">All Statuses</option>
                    <option value="received">Received</option>
                    <option value="packed">Packed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-3 py-3">Order &amp; Date</th>
                      <th className="px-3 py-3">Donor &amp; Place</th>
                      <th className="px-3 py-3">Qty / Amount</th>
                      <th className="px-3 py-3">UTR &amp; Proof</th>
                      <th className="px-3 py-3">Payment Status</th>
                      <th className="px-3 py-3">Order Status</th>
                      <th className="px-3 py-3 text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50/60">
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-1.5">
                            <p className="font-mono font-bold text-[#0B1F3A]">
                              {o.order_code}
                            </p>
                            {o.order_status === "delivered" && (
                              <span
                                title="Delivered"
                                className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400">
                            {new Date(o.created_at).toLocaleDateString("en-IN")}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-bold text-[#0B1F3A]">{o.name}</p>
                          <p className="text-slate-500">
                            {o.phone} • {o.place}
                          </p>
                          {o.is_care_of && o.care_of_name && (
                            <span className="mt-0.5 inline-block rounded bg-[#D4AF37]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#0B1F3A]">
                              C/O: {o.care_of_name}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-bold text-[#0B1F3A]">
                            {o.total_kg} kg
                          </p>
                          <p className="text-slate-500">
                            ₹{o.total_amount.toLocaleString("en-IN")}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-mono text-[#0B1F3A]">
                            {o.utr_number || "-"}
                          </p>
                          {o.screenshot_url && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewScreenshot(o.screenshot_url)
                              }
                              className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#D4AF37] hover:underline"
                            >
                              <Eye className="h-3.5 w-3.5" /> View Screenshot
                            </button>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <select
                            value={o.payment_status}
                            onChange={(e) =>
                              handleOrderUpdate(o.id, {
                                payment_status: e.target.value as PaymentStatus,
                              })
                            }
                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold outline-none ${
                              o.payment_status === "verified"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : o.payment_status === "rejected"
                                ? "border-rose-200 bg-rose-50 text-rose-700"
                                : "border-amber-200 bg-amber-50 text-amber-700"
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="verified">Verified (Received)</option>
                            <option value="rejected">Not Received</option>
                          </select>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-1.5">
                            <select
                              value={o.order_status}
                              onChange={(e) =>
                                handleOrderUpdate(o.id, {
                                  order_status: e.target.value as OrderStatus,
                                })
                              }
                              className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold outline-none ${
                                o.order_status === "delivered"
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                                  : "border-slate-200 bg-white text-[#0B1F3A]"
                              }`}
                            >
                              <option value="received">Received</option>
                              <option value="packed">Packed</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered ✓</option>
                            </select>
                            {o.order_status === "delivered" && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(o)}
                            title="Delete Order"
                            aria-label={`Delete order ${o.order_code}`}
                            className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredOrders.length > ORDERS_PER_PAGE && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
                  <span className="text-slate-500">
                    Showing{" "}
                    <strong>
                      {(safeOrderPage - 1) * ORDERS_PER_PAGE + 1}
                    </strong>
                    –
                    <strong>
                      {Math.min(
                        safeOrderPage * ORDERS_PER_PAGE,
                        filteredOrders.length
                      )}
                    </strong>{" "}
                    of <strong>{filteredOrders.length}</strong> orders
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safeOrderPage <= 1}
                      onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold text-[#3E4F1E] hover:bg-slate-50 disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <span className="font-bold text-[#3E4F1E]">
                      Page {safeOrderPage} / {totalOrderPages}
                    </span>
                    <button
                      type="button"
                      disabled={safeOrderPage >= totalOrderPages}
                      onClick={() =>
                        setOrderPage((p) => Math.min(totalOrderPages, p + 1))
                      }
                      className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold text-[#3E4F1E] hover:bg-slate-50 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* 4. REWARDS (Donor Leaderboard Rank List + C/O Leaderboard) */}
          {tab === "rewards" && (
            <motion.div
              key="rewards"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-heading text-lg font-bold text-[#3E4F1E]">
                    Rewards &amp; Leaderboards
                  </h2>
                  <p className="text-xs text-slate-500">
                    View full Donor Rank List and C/O Referral Leaderboard.
                  </p>
                </div>
                <div className="inline-flex rounded-full bg-[#FBF9EC] p-1 border border-[#5C732F]/20">
                  <button
                    type="button"
                    onClick={() => setRewardsSubTab("donors")}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      rewardsSubTab === "donors"
                        ? "bg-[#5C732F] text-white shadow-sm"
                        : "text-[#3E4F1E]"
                    }`}
                  >
                    Donor Rank List ({donorLeaderboard.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setRewardsSubTab("care_of")}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      rewardsSubTab === "care_of"
                        ? "bg-[#5C732F] text-white shadow-sm"
                        : "text-[#3E4F1E]"
                    }`}
                  >
                    C/O Leaderboard ({careOfList.length})
                  </button>
                </div>
              </div>

              {rewardsSubTab === "donors" ? (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Rank</th>
                        <th className="px-4 py-3">Donor Name</th>
                        <th className="px-4 py-3">Place</th>
                        <th className="px-4 py-3">Orders</th>
                        <th className="px-4 py-3">Total kg</th>
                        <th className="px-4 py-3">Total Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {donorLeaderboard.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-4 py-8 text-center text-slate-400"
                          >
                            No donors recorded yet.
                          </td>
                        </tr>
                      ) : (
                        donorLeaderboard.slice(0, 200).map((row, idx) => (
                          <tr
                            key={`${row.name}-${idx}`}
                            className="hover:bg-[#FBF9EC]/60"
                          >
                            <td className="px-4 py-3 font-heading font-extrabold text-[#3E4F1E]">
                              {idx < 3 ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#E8B838]/25 px-2.5 py-0.5 text-[#3E4F1E]">
                                  <Crown className="h-3 w-3 text-[#E8B838]" />#
                                  {idx + 1}
                                </span>
                              ) : (
                                `#${idx + 1}`
                              )}
                            </td>
                            <td className="px-4 py-3 font-bold text-[#3E4F1E]">
                              {row.name}
                            </td>
                            <td className="px-4 py-3 text-slate-500">
                              {row.place}
                            </td>
                            <td className="px-4 py-3">{row.ordersCount}</td>
                            <td className="px-4 py-3 font-bold text-[#5C732F]">
                              {row.totalKg} kg
                            </td>
                            <td className="px-4 py-3 font-bold text-[#3E4F1E]">
                              ₹{row.totalAmount.toLocaleString("en-IN")}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Rank</th>
                        <th className="px-4 py-3">C/O Person Name</th>
                        <th className="px-4 py-3">Orders</th>
                        <th className="px-4 py-3">Total kg</th>
                        <th className="px-4 py-3">Verified Amt</th>
                        <th className="px-4 py-3">Pending Amt</th>
                        <th className="px-4 py-3">Total Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {careOfList.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-4 py-8 text-center text-slate-400"
                          >
                            No C/O referrals recorded yet.
                          </td>
                        </tr>
                      ) : (
                        careOfList.map((row, idx) => (
                          <tr
                            key={row.careOfName}
                            className="hover:bg-[#FBF9EC]/60"
                          >
                            <td className="px-4 py-3 font-heading font-extrabold text-[#3E4F1E]">
                              #{idx + 1}
                            </td>
                            <td className="px-4 py-3 font-bold text-[#3E4F1E]">
                              {row.careOfName}
                            </td>
                            <td className="px-4 py-3">{row.ordersCount}</td>
                            <td className="px-4 py-3 font-bold text-[#5C732F]">
                              {row.totalKg} kg
                            </td>
                            <td className="px-4 py-3 font-semibold text-emerald-600">
                              ₹{row.verifiedAmount.toLocaleString("en-IN")}
                            </td>
                            <td className="px-4 py-3 font-semibold text-amber-600">
                              ₹{row.pendingAmount.toLocaleString("en-IN")}
                            </td>
                            <td className="px-4 py-3 font-bold text-[#3E4F1E]">
                              ₹{row.totalAmount.toLocaleString("en-IN")}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 4: REPORT GENERATOR */}
          {tab === "reports" && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              {REPORT_CARDS.map((r) => (
                <div
                  key={r.type}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition"
                >
                  <div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5C732F] text-[#F2C94C]">
                      <ArrowDownToLine className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-heading text-base font-bold text-[#3E4F1E]">
                      {r.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                      {r.desc}
                    </p>
                  </div>

                  <div className="mt-5 flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => exportReportPdf(r.type, orders, stockLogs)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#5C732F] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-[#4A5D23] transition"
                    >
                      <Download className="h-3.5 w-3.5 text-[#F2C94C]" /> A4 PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => exportReportCsv(r.type, orders, stockLogs)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#5C732F]/25 bg-[#FBF9EC] px-3.5 py-2.5 text-xs font-bold text-[#3E4F1E] hover:bg-[#F3EED6] transition"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" /> CSV
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      )}

      {/* Remove All Data Confirmation Modal */}
      <AnimatePresence>
        {confirmRemoveAll && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !removingAll && setConfirmRemoveAll(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-center font-heading text-lg font-extrabold text-slate-900">
                Remove All Orders &amp; Stock Logs?
              </h3>
              <p className="mt-2 text-center text-xs text-slate-600 leading-relaxed">
                This will permanently delete all{" "}
                <strong>{orders.length} orders</strong> and{" "}
                <strong>{stockLogs.length} stock logs</strong>. This action cannot
                be undone.
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  disabled={removingAll}
                  onClick={() => setConfirmRemoveAll(false)}
                  className="flex-1 rounded-full border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={removingAll}
                  onClick={handleRemoveAllData}
                  className="flex-1 rounded-full bg-rose-600 py-2.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  {removingAll ? "Removing..." : "Yes, Remove All"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Screenshot Preview Modal */}
      <AnimatePresence>
        {previewScreenshot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewScreenshot(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg rounded-2xl bg-white p-3 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPreviewScreenshot(null)}
                className="absolute right-2 top-2 rounded-full bg-[#0B1F3A] p-1.5 text-white"
              >
                <X className="h-4 w-4" />
              </button>
              <Image
                src={previewScreenshot}
                alt="UPI Payment Screenshot"
                width={600}
                height={800}
                className="max-h-[80vh] w-auto rounded-xl object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
