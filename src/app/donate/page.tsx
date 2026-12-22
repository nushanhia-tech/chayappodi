"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Loader2,
  MapPin,
  Minus,
  PackageSearch,
  Plus,
  QrCode,
  Upload,
  UserCheck,
  X,
} from "lucide-react";
import {
  createOrder,
  fetchOrders,
  fetchSettings,
  generateOrderCode,
  getCareOfSuggestions,
  uploadMediaFile,
} from "@/lib/data";
import type { AppSettings, Order } from "@/types/database";

export default function DonatePage() {
  const [settings, setSettings] = useState<AppSettings>({
    id: 1,
    price_1kg: 500,
    price_half_kg: 260,
    upi_id: "chayappodi@upi",
    merchant_name: "Chayappodi Donation Programme",
    carousel_images: [
      "/images/tea-1.svg",
      "/images/tea-2.svg",
      "/images/tea-3.svg",
    ],
    updated_at: "",
  });
  const [careOfSuggestions, setCareOfSuggestions] = useState<string[]>([]);

  // Carousel state
  const [slideIdx, setSlideIdx] = useState(0);

  // Form state
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [place, setPlace] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [locating, setLocating] = useState(false);

  const [isCareOf, setIsCareOf] = useState(false);
  const [careOfName, setCareOfName] = useState("");

  const [qty1kg, setQty1kg] = useState(1);
  const [qtyHalfKg, setQtyHalfKg] = useState(0);

  const [formError, setFormError] = useState("");

  // Payment modal state
  const [showPayModal, setShowPayModal] = useState(false);
  const [pendingOrderCode, setPendingOrderCode] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Confirmation state
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function init() {
      const [s, orders] = await Promise.all([fetchSettings(), fetchOrders()]);
      setSettings(s);
      setCareOfSuggestions(getCareOfSuggestions(orders));
    }
    init();
  }, []);

  // Auto-play carousel
  const images = settings.carousel_images.length
    ? settings.carousel_images
    : ["/images/tea-1.svg"];

  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % images.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [images.length]);

  const totalKg = Number((qty1kg * 1 + qtyHalfKg * 0.5).toFixed(2));
  const totalAmount =
    qty1kg * settings.price_1kg + qtyHalfKg * settings.price_half_kg;

  async function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setFormError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setFormError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};
            const resolvedPlace =
              addr.town ||
              addr.city ||
              addr.village ||
              addr.suburb ||
              addr.county ||
              addr.state_district ||
              "";
            if (resolvedPlace) {
              setPlace(resolvedPlace);
            }
          }
        } catch {
          // Reverse geocode fallback: keep coordinates
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setFormError(
          "Unable to fetch your location. Please allow GPS access or type your place."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function handleOpenPayment(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    const cleanPhone = phone.replace(/\D/g, "");
    if (!name.trim()) return setFormError("Please enter your full name.");
    if (!address.trim()) return setFormError("Please enter your full address.");
    if (cleanPhone.length !== 10)
      return setFormError("Please enter a valid 10-digit phone number.");
    if (!place.trim()) return setFormError("Please enter your place.");
    if (isCareOf && !careOfName.trim())
      return setFormError("Please enter the Care Of (C/O) person's name.");
    if (qty1kg === 0 && qtyHalfKg === 0)
      return setFormError("Please select at least one packet (1 kg or 0.5 kg).");

    setPendingOrderCode(generateOrderCode());
    setSubmitError("");
    setShowPayModal(true);
  }

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(
    settings.upi_id
  )}&pn=${encodeURIComponent(
    settings.merchant_name
  )}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent(pendingOrderCode)}`;

  async function handleConfirmOrder(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");
    const cleanUtr = utrNumber.trim();
    if (!/^[a-zA-Z0-9]{12}$/.test(cleanUtr)) {
      setSubmitError("Please enter a valid 12-digit UTR / Transaction Reference Number.");
      return;
    }

    setSubmitting(true);
    try {
      let screenshotUrl: string | null = null;
      if (screenshotFile) {
        screenshotUrl = await uploadMediaFile(screenshotFile, "screenshots");
      }

      const created = await createOrder({
        order_code: pendingOrderCode,
        name,
        address,
        phone: phone.replace(/\D/g, ""),
        place,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        is_care_of: isCareOf,
        care_of_name: isCareOf ? careOfName : null,
        qty_1kg: qty1kg,
        qty_half_kg: qtyHalfKg,
        total_kg: totalKg,
        total_amount: totalAmount,
        utr_number: cleanUtr,
        screenshot_url: screenshotUrl,
      });

      setShowPayModal(false);
      setConfirmedOrder(created);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to submit order."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleCopyOrderId() {
    if (!confirmedOrder) return;
    navigator.clipboard.writeText(confirmedOrder.order_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl border border-[#D4AF37]/40 bg-white p-8 text-center shadow-xl"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-extrabold text-[#0B1F3A]">
            Thank You for Your Contribution!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your Chayappodi order has been recorded and is queued for payment
            verification.
          </p>

          <div className="mt-6 rounded-2xl bg-[#0B1F3A] p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
              Your Order ID
            </p>
            <div className="mt-2 flex items-center justify-center gap-3">
              <span className="font-heading text-2xl font-extrabold tracking-wider">
                {confirmedOrder.order_code}
              </span>
              <button
                type="button"
                onClick={handleCopyOrderId}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25 transition"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#D4AF37]" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left text-xs">
            <div>
              <span className="text-slate-400 block">Contributor</span>
              <span className="font-semibold text-[#0B1F3A]">
                {confirmedOrder.name}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Total Weight</span>
              <span className="font-semibold text-[#0B1F3A]">
                {confirmedOrder.total_kg} kg
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Amount Paid</span>
              <span className="font-semibold text-[#0B1F3A]">
                ₹{confirmedOrder.total_amount.toLocaleString("en-IN")}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">UTR Number</span>
              <span className="font-semibold text-[#0B1F3A]">
                {confirmedOrder.utr_number}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/track?code=${encodeURIComponent(confirmedOrder.order_code)}`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#D4AF37] px-5 py-3.5 font-heading text-sm font-bold text-[#0B1F3A] shadow-md hover:bg-[#e5c453] transition"
            >
              <PackageSearch className="h-4 w-4" />
              Track This Order
            </Link>
            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                setUtrNumber("");
                setScreenshotFile(null);
              }}
              className="inline-flex flex-1 items-center justify-center rounded-2xl border border-slate-200 px-5 py-3.5 font-heading text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50 transition"
            >
              Place Another Order
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* CAROUSEL AREA */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-[#0B1F3A] shadow-xl"
      >
        <div className="relative aspect-[16/8] w-full overflow-hidden sm:aspect-[16/7]">
          <AnimatePresence mode="wait">
            <motion.img
              key={images[slideIdx]}
              src={images[slideIdx]}
              alt={`Chayappodi Programme Slide ${slideIdx + 1}`}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.4 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (info.offset.x < -50) {
                  setSlideIdx((prev) => (prev + 1) % images.length);
                } else if (info.offset.x > 50) {
                  setSlideIdx(
                    (prev) => (prev - 1 + images.length) % images.length
                  );
                }
              }}
              className="h-full w-full object-cover cursor-grab active:cursor-grabbing"
            />
          </AnimatePresence>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setSlideIdx(
                    (prev) => (prev - 1 + images.length) % images.length
                  )
                }
                aria-label="Previous Slide"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#0B1F3A]/70 p-2 text-white backdrop-blur-md hover:bg-[#D4AF37] hover:text-[#0B1F3A] transition"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setSlideIdx((prev) => (prev + 1) % images.length)
                }
                aria-label="Next Slide"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#0B1F3A]/70 p-2 text-white backdrop-blur-md hover:bg-[#D4AF37] hover:text-[#0B1F3A] transition"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSlideIdx(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      i === slideIdx
                        ? "w-7 bg-[#D4AF37]"
                        : "w-2 bg-white/50 hover:bg-white"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </motion.div>

      {/* DONATION & ORDER FORM */}
      <motion.form
        onSubmit={handleOpenPayment}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-10"
      >
        <div className="border-b border-slate-100 pb-5">
          <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A] sm:text-3xl">
            Contribute &amp; Order Chayappodi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Fill in your details below, choose your tea powder quantity, and
            complete payment via UPI.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Full Name */}
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-[#0B1F3A] outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/25"
            />
          </div>

          {/* Full Address */}
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
              Full Address <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House name, street, landmark, PIN code"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-[#0B1F3A] outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/25"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
              Phone Number (10 digits) <span className="text-rose-500">*</span>
            </label>
            <input
              type="tel"
              required
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              placeholder="9876543210"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-[#0B1F3A] outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/25"
            />
          </div>

          {/* Place + GPS */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
              Place <span className="text-rose-500">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder="Town / Village"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-[#0B1F3A] outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/25"
              />
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={locating}
                title="Use Current Location"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#0B1F3A]/20 bg-[#0B1F3A] px-3.5 py-3 text-xs font-semibold text-white hover:bg-[#132F54] disabled:opacity-60 transition"
              >
                {locating ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37]" />
                ) : (
                  <MapPin className="h-4 w-4 text-[#D4AF37]" />
                )}
                <span className="hidden sm:inline">GPS</span>
              </button>
            </div>
          </div>

          {/* By Care Of (C/O) Toggle */}
          <div className="sm:col-span-2">
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 transition hover:border-[#D4AF37]/60">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#D4AF37]">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div>
                  <span className="block text-sm font-bold text-[#0B1F3A]">
                    By Care Of (C/O)?
                  </span>
                  <span className="text-xs text-slate-500">
                    Toggle on if you are ordering through a volunteer or C/O
                    person
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isCareOf}
                onChange={(e) => setIsCareOf(e.target.checked)}
                className="h-5 w-5 rounded accent-[#0B1F3A]"
              />
            </label>

            <AnimatePresence>
              {isCareOf && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/5 p-4">
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                      C/O Person&apos;s Name{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      list="care-of-list"
                      required={isCareOf}
                      value={careOfName}
                      onChange={(e) => setCareOfName(e.target.value)}
                      placeholder="Type or select C/O person's name"
                      className="w-full rounded-xl border border-[#D4AF37]/50 bg-white px-4 py-2.5 text-sm text-[#0B1F3A] outline-none focus:ring-2 focus:ring-[#D4AF37]/30"
                    />
                    <datalist id="care-of-list">
                      {careOfSuggestions.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>

                    {careOfSuggestions.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {careOfSuggestions.slice(0, 6).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setCareOfName(s)}
                            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                              careOfName === s
                                ? "bg-[#0B1F3A] text-[#D4AF37]"
                                : "bg-white text-slate-600 border border-slate-200 hover:border-[#D4AF37]"
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quantity Selectors */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-heading text-base font-bold text-[#0B1F3A]">
                  1 kg Packet
                </p>
                <p className="text-xs font-semibold text-[#D4AF37]">
                  ₹{settings.price_1kg.toLocaleString("en-IN")} / pack
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQty1kg((q) => Math.max(0, q - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0B1F3A] hover:bg-slate-100 transition"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-heading text-lg font-extrabold text-[#0B1F3A]">
                  {qty1kg}
                </span>
                <button
                  type="button"
                  onClick={() => setQty1kg((q) => q + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1F3A] text-white hover:bg-[#132F54] transition"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-heading text-base font-bold text-[#0B1F3A]">
                  0.5 kg Packet
                </p>
                <p className="text-xs font-semibold text-[#D4AF37]">
                  ₹{settings.price_half_kg.toLocaleString("en-IN")} / pack
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQtyHalfKg((q) => Math.max(0, q - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0B1F3A] hover:bg-slate-100 transition"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-heading text-lg font-extrabold text-[#0B1F3A]">
                  {qtyHalfKg}
                </span>
                <button
                  type="button"
                  onClick={() => setQtyHalfKg((q) => q + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1F3A] text-white hover:bg-[#132F54] transition"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* LIVE TOTAL DISPLAY */}
        <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl bg-[#0B1F3A] p-5 text-white sm:flex-row">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Total Quantity:{" "}
              <span className="text-[#D4AF37] font-bold">{totalKg} kg</span>
            </p>
            <p className="mt-0.5 font-heading text-2xl font-extrabold text-white sm:text-3xl">
              ₹{totalAmount.toLocaleString("en-IN")}
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#e5c453] px-8 py-4 font-heading text-base font-bold text-[#0B1F3A] shadow-lg shadow-[#D4AF37]/25 sm:w-auto"
          >
            <QrCode className="h-5 w-5" />
            Pay Now
          </motion.button>
        </div>

        {formError && (
          <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-600">
            {formError}
          </p>
        )}
      </motion.form>

      {/* UPI PAYMENT MODAL */}
      <AnimatePresence>
        {showPayModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.93, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.93, y: 20 }}
              className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setShowPayModal(false)}
                className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="text-center">
                <span className="inline-block rounded-full bg-[#D4AF37]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                  Order Ref: {pendingOrderCode}
                </span>
                <h2 className="mt-2 font-heading text-xl font-extrabold text-[#0B1F3A]">
                  Scan &amp; Pay ₹{totalAmount.toLocaleString("en-IN")}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  UPI ID: <strong className="text-[#0B1F3A]">{settings.upi_id}</strong>
                </p>

                <div className="mx-auto mt-5 inline-flex rounded-2xl border-2 border-[#D4AF37]/40 bg-white p-4 shadow-md">
                  <QRCodeSVG
                    value={upiDeepLink}
                    size={180}
                    level="M"
                    fgColor="#0B1F3A"
                  />
                </div>

                <div className="mt-4">
                  <a
                    href={upiDeepLink}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0B1F3A] px-5 py-3.5 font-heading text-sm font-bold text-[#D4AF37] shadow hover:bg-[#132F54] transition"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Pay via UPI App (GPay / PhonePe / Paytm)
                  </a>
                </div>
              </div>

              <form
                onSubmit={handleConfirmOrder}
                className="mt-6 space-y-4 border-t border-slate-100 pt-5"
              >
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                    12-Digit UTR / Transaction Reference{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={12}
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value.trim())}
                    placeholder="e.g. 412899012345"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-mono text-[#0B1F3A] outline-none focus:border-[#D4AF37] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                    Upload Payment Screenshot (Optional)
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600 hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition">
                    <Upload className="h-4 w-4 text-[#D4AF37]" />
                    <span className="truncate">
                      {screenshotFile
                        ? screenshotFile.name
                        : "Choose screenshot image"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        setScreenshotFile(e.target.files?.[0] ?? null)
                      }
                      className="hidden"
                    />
                  </label>
                </div>

                {submitError && (
                  <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#D4AF37] px-6 py-3.5 font-heading text-sm font-bold text-[#0B1F3A] shadow-md hover:bg-[#e5c453] disabled:opacity-60 transition"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Order...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Submit Payment &amp; Confirm Order
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
