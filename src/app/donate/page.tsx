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
  Clock,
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
  fetchCareOfSuggestionsList,
  fetchSettings,
  generateOrderCode,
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
  const [extraDonation, setExtraDonation] = useState("");

  const [formError, setFormError] = useState("");

  // Payment modal state
  const [showPayModal, setShowPayModal] = useState(false);
  const [pendingOrderCode, setPendingOrderCode] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [launchedUpiApp, setLaunchedUpiApp] = useState(false);
  const [returnedFromUpi, setReturnedFromUpi] = useState(false);

  // Confirmation state
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function init() {
      const [s, suggestions] = await Promise.all([
        fetchSettings(),
        fetchCareOfSuggestionsList(),
      ]);
      setSettings(s);
      setCareOfSuggestions(suggestions);
    }
    init();
  }, []);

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

  const extraDonationNum = Math.max(0, Number(extraDonation) || 0);
  const totalKg = Number((qty1kg * 1 + qtyHalfKg * 0.5).toFixed(2));
  const totalAmount =
    qty1kg * settings.price_1kg +
    qtyHalfKg * settings.price_half_kg +
    extraDonationNum;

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
          // keep coordinates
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

  function validateForm(): boolean {
    setFormError("");
    const cleanPhone = phone.replace(/\D/g, "");
    if (!name.trim()) {
      setFormError("Please enter your full name.");
      return false;
    }
    if (!address.trim()) {
      setFormError("Please enter your full address.");
      return false;
    }
    if (cleanPhone.length !== 10) {
      setFormError("Please enter a valid 10-digit phone number.");
      return false;
    }
    if (!place.trim()) {
      setFormError("Please enter your place.");
      return false;
    }
    if (isCareOf && !careOfName.trim()) {
      setFormError("Please enter the Care Of (C/O) person's name.");
      return false;
    }
    if (qty1kg === 0 && qtyHalfKg === 0 && extraDonationNum <= 0) {
      setFormError(
        "Please select at least one packet (1 kg or 0.5 kg) or enter an extra donation."
      );
      return false;
    }
    return true;
  }

  function handlePayNow(e: React.FormEvent) {
    e.preventDefault();
    if (!validateForm()) return;
    setPendingOrderCode(generateOrderCode());
    setSubmitError("");
    setLaunchedUpiApp(false);
    setReturnedFromUpi(false);
    setShowPayModal(true);
  }

  // Detect when user returns to browser after paying in UPI app
  useEffect(() => {
    if (!showPayModal || !launchedUpiApp) return;
    function onReturn() {
      if (document.visibilityState === "visible") {
        setReturnedFromUpi(true);
      }
    }
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("focus", onReturn);
    return () => {
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("focus", onReturn);
    };
  }, [showPayModal, launchedUpiApp]);

  async function handlePayLater() {
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      const code = generateOrderCode();
      const created = await createOrder({
        order_code: code,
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
        extra_donation: extraDonationNum,
        total_amount: totalAmount,
        utr_number: "PAY_LATER",
        screenshot_url: null,
      });
      setConfirmedOrder(created);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to submit order."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(
    settings.upi_id
  )}&pn=${encodeURIComponent(
    settings.merchant_name
  )}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent(pendingOrderCode)}`;

  async function submitOrderWithScreenshot(file: File) {
    setSubmitError("");
    const cleanUtr = utrNumber.trim();
    setSubmitting(true);
    try {
      const screenshotUrl = await uploadMediaFile(file, "screenshots");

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
        extra_donation: extraDonationNum,
        total_amount: totalAmount,
        utr_number: cleanUtr || null,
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

  async function handleConfirmOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!screenshotFile) {
      setSubmitError("Please upload your payment screenshot to confirm.");
      return;
    }
    await submitOrderWithScreenshot(screenshotFile);
  }

  function handleCopyOrderId() {
    if (!confirmedOrder) return;
    navigator.clipboard.writeText(confirmedOrder.order_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-[28px] border border-[#5C732F]/25 bg-[#FBF9EC] p-8 text-center shadow-xl"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5C732F] text-[#F2C94C]">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-extrabold text-[#3E4F1E]">
            Thank You for Your Contribution!
          </h1>
          <p className="mt-2 text-sm text-[#4A5D23]">
            {confirmedOrder.utr_number === "PAY_LATER"
              ? "Your order has been registered under Pay Later. You can track its status anytime."
              : "Your Chayappodi order has been recorded and is queued for payment verification."}
          </p>

          <div className="mt-6 rounded-2xl bg-[#5C732F] p-5 text-white shadow-md">
            <p className="text-xs font-bold uppercase tracking-widest text-[#F2C94C]">
              Your Order ID
            </p>
            <div className="mt-2 flex items-center justify-center gap-3">
              <span className="font-heading text-2xl font-extrabold tracking-wider">
                {confirmedOrder.order_code}
              </span>
              <button
                type="button"
                onClick={handleCopyOrderId}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1.5 text-xs font-semibold hover:bg-white/30 transition"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#F2C94C]" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-[#5C732F]/20 bg-white p-4 text-left text-xs">
            <div>
              <span className="text-slate-400 block">Contributor</span>
              <span className="font-bold text-[#3E4F1E]">
                {confirmedOrder.name}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Total Weight</span>
              <span className="font-bold text-[#3E4F1E]">
                {confirmedOrder.total_kg} kg
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Total Amount</span>
              <span className="font-bold text-[#3E4F1E]">
                ₹{confirmedOrder.total_amount.toLocaleString("en-IN")}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Payment</span>
              <span className="font-bold text-[#5C732F]">
                {confirmedOrder.utr_number === "PAY_LATER"
                  ? "Pay Later"
                  : confirmedOrder.utr_number}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/track?code=${encodeURIComponent(confirmedOrder.order_code)}`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#5C732F] px-5 py-3.5 font-heading text-sm font-bold text-white shadow-md hover:bg-[#4A5D23] transition"
            >
              <PackageSearch className="h-4 w-4 text-[#F2C94C]" />
              Track This Order
            </Link>
            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                setUtrNumber("");
                setScreenshotFile(null);
              }}
              className="inline-flex flex-1 items-center justify-center rounded-full border border-[#5C732F]/30 bg-white px-5 py-3.5 font-heading text-sm font-bold text-[#3E4F1E] hover:bg-[#F3EED6] transition"
            >
              Place Another Order
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl lg:max-w-3xl px-3 py-5 sm:px-6 sm:py-8">
      {/* MAIN CREAM CARD MATCHING THE MOCKUP */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[24px] sm:rounded-[32px] border border-[#5C732F]/25 bg-[#FBF9EC] p-4 shadow-2xl shadow-[#5C732F]/10 sm:p-7"
      >
        {/* PHOTO AREA CAROUSEL */}
        <div className="relative overflow-hidden rounded-3xl border border-[#5C732F]/30 bg-white shadow-sm">
          <div className="relative aspect-[16/9] w-full overflow-hidden">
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
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#5C732F]/80 p-2 text-white backdrop-blur-sm hover:bg-[#3E4F1E] transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSlideIdx((prev) => (prev + 1) % images.length)
                  }
                  aria-label="Next Slide"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#5C732F]/80 p-2 text-white backdrop-blur-sm hover:bg-[#3E4F1E] transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSlideIdx(i)}
                      aria-label={`Go to slide ${i + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        i === slideIdx
                          ? "w-6 bg-[#5C732F]"
                          : "w-2 bg-[#5C732F]/35 hover:bg-[#5C732F]"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* FORM FIELDS */}
        <form onSubmit={handlePayNow} className="mt-5 space-y-3.5 sm:mt-6 sm:space-y-4">
          {/* Name */}
          <div>
            <label className="mb-1 block text-xs font-bold text-[#3E4F1E]">
              Name <span className="text-[#E05A47]">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-[#5C732F]/40 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#2D3B14] outline-none transition focus:border-[#5C732F] focus:ring-2 focus:ring-[#E8B838]/35"
            />
          </div>

          {/* Address */}
          <div>
            <label className="mb-1 block text-xs font-bold text-[#3E4F1E]">
              Address <span className="text-[#E05A47]">*</span>
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House name, street, landmark"
              className="w-full rounded-xl border border-[#5C732F]/40 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#2D3B14] outline-none transition focus:border-[#5C732F] focus:ring-2 focus:ring-[#E8B838]/35"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label className="mb-1 block text-xs font-bold text-[#3E4F1E]">
              Phone Number <span className="text-[#E05A47]">*</span>
            </label>
            <input
              type="tel"
              inputMode="numeric"
              required
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              placeholder="10-digit mobile number"
              className="w-full rounded-xl border border-[#5C732F]/40 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#2D3B14] outline-none transition focus:border-[#5C732F] focus:ring-2 focus:ring-[#E8B838]/35"
            />
          </div>

          {/* Place + GPS */}
          <div>
            <label className="mb-1 block text-xs font-bold text-[#3E4F1E]">
              Place <span className="text-[#E05A47]">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder="Town / Village"
                className="w-full rounded-xl border border-[#5C732F]/40 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#2D3B14] outline-none transition focus:border-[#5C732F] focus:ring-2 focus:ring-[#E8B838]/35"
              />
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={locating}
                title="Use Current Location"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#5C732F] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-[#4A5D23] disabled:opacity-60 transition"
              >
                {locating ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#F2C94C]" />
                ) : (
                  <MapPin className="h-4 w-4 text-[#F2C94C]" />
                )}
                <span className="hidden sm:inline">Location</span>
              </button>
            </div>
          </div>

          {/* By c/o */}
          <div>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#5C732F]/35 bg-white px-4 py-3 transition hover:border-[#5C732F]">
              <div className="flex items-center gap-2.5">
                <UserCheck className="h-4 w-4 text-[#5C732F]" />
                <span className="text-xs font-bold text-[#3E4F1E]">
                  By c/o (Care Of)?
                </span>
              </div>
              <input
                type="checkbox"
                checked={isCareOf}
                onChange={(e) => setIsCareOf(e.target.checked)}
                className="h-4 w-4 rounded accent-[#5C732F]"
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
                  <div className="mt-2.5 rounded-xl border border-[#E8B838]/60 bg-white p-3.5">
                    <label className="mb-1 block text-xs font-bold text-[#3E4F1E]">
                      C/O Person&apos;s Name{" "}
                      <span className="text-[#E05A47]">*</span>
                    </label>
                    <input
                      type="text"
                      list="care-of-list"
                      required={isCareOf}
                      value={careOfName}
                      onChange={(e) => setCareOfName(e.target.value)}
                      placeholder="Enter C/O person's name"
                      className="w-full rounded-lg border border-[#5C732F]/35 bg-[#FBF9EC] px-3.5 py-2 text-sm text-[#2D3B14] outline-none focus:border-[#5C732F]"
                    />
                    <datalist id="care-of-list">
                      {careOfSuggestions.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>

                    {careOfSuggestions.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {careOfSuggestions.slice(0, 6).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setCareOfName(s)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                              careOfName === s
                                ? "bg-[#5C732F] text-white"
                                : "bg-[#FBF9EC] text-[#3E4F1E] border border-[#5C732F]/25 hover:border-[#5C732F]"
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

          {/* Quantity 1 kg and 0.5 kg side-by-side even on phone UI */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <div>
              <span className="mb-1 block text-[11px] sm:text-xs font-bold text-[#3E4F1E]">
                Quantity (₹{settings.price_1kg})
              </span>
              <div className="flex flex-col gap-2 rounded-xl border border-[#5C732F]/40 bg-white px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
                <span className="font-heading text-lg font-extrabold text-[#3E4F1E] sm:text-xl">
                  1 kg
                </span>
                <div className="flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => setQty1kg((q) => Math.max(0, q - 1))}
                    className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-[#5C732F]/30 bg-[#FBF9EC] text-[#3E4F1E] hover:bg-[#F3EED6]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={qty1kg}
                    onChange={(e) =>
                      setQty1kg(Math.max(0, parseInt(e.target.value || "0", 10)))
                    }
                    className="w-10 sm:w-12 rounded-lg border border-[#5C732F]/25 bg-[#FBF9EC] py-1 text-center font-heading text-base font-extrabold text-[#3E4F1E] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQty1kg((q) => q + 1)}
                    className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-[#5C732F] text-white hover:bg-[#4A5D23]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <span className="mb-1 block text-[11px] sm:text-xs font-bold text-[#3E4F1E]">
                Quantity (₹{settings.price_half_kg})
              </span>
              <div className="flex flex-col gap-2 rounded-xl border border-[#5C732F]/40 bg-white px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
                <span className="font-heading text-lg font-extrabold text-[#3E4F1E] sm:text-xl">
                  0.5kg
                </span>
                <div className="flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => setQtyHalfKg((q) => Math.max(0, q - 1))}
                    className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-[#5C732F]/30 bg-[#FBF9EC] text-[#3E4F1E] hover:bg-[#F3EED6]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={qtyHalfKg}
                    onChange={(e) =>
                      setQtyHalfKg(
                        Math.max(0, parseInt(e.target.value || "0", 10))
                      )
                    }
                    className="w-10 sm:w-12 rounded-lg border border-[#5C732F]/25 bg-[#FBF9EC] py-1 text-center font-heading text-base font-extrabold text-[#3E4F1E] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQtyHalfKg((q) => q + 1)}
                    className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-[#5C732F] text-white hover:bg-[#4A5D23]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Extra Donation */}
          <div>
            <label className="mb-1 block text-xs font-bold text-[#3E4F1E]">
              Extra Donation (Optional)
            </label>
            <div className="flex flex-col gap-2 rounded-xl border border-[#5C732F]/40 bg-white px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 flex-1">
                <span className="font-heading text-base font-extrabold text-[#5C732F]">
                  ₹
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={extraDonation}
                  onChange={(e) => setExtraDonation(e.target.value)}
                  placeholder="Enter extra donation amount"
                  className="w-full bg-transparent text-base sm:text-sm font-semibold text-[#2D3B14] outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[100, 500, 1000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() =>
                      setExtraDonation(String((Number(extraDonation) || 0) + amt))
                    }
                    className="rounded-full border border-[#5C732F]/25 bg-[#FBF9EC] px-2.5 py-1 text-[11px] font-bold text-[#3E4F1E] hover:bg-[#5C732F] hover:text-white transition"
                  >
                    +₹{amt}
                  </button>
                ))}
                {extraDonationNum > 0 && (
                  <button
                    type="button"
                    onClick={() => setExtraDonation("")}
                    className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Total Amount Box */}
          <div>
            <label className="mb-1 block text-xs font-bold text-[#3E4F1E]">
              Total Amount ({totalKg} kg
              {extraDonationNum > 0
                ? ` + ₹${extraDonationNum.toLocaleString("en-IN")} extra`
                : ""}
              )
            </label>
            <div className="flex items-center justify-between rounded-xl border border-[#5C732F]/45 bg-white px-4 py-3">
              <span className="text-xs font-semibold text-[#5C732F]">
                Payable Amount
              </span>
              <span className="font-heading text-xl sm:text-2xl font-extrabold text-[#3E4F1E]">
                ₹{totalAmount.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {formError && (
            <p className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-600">
              {formError}
            </p>
          )}

          {/* PAY NOW & PAY LATER PILL BUTTONS side-by-side on phone UI */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 sm:gap-3 sm:pt-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-[#5C732F] px-3 sm:px-6 py-3 sm:py-3.5 font-heading text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-md hover:bg-[#4A5D23] disabled:opacity-60 transition"
            >
              <QrCode className="h-4 w-4 text-[#F2C94C] shrink-0" />
              <span>PAY NOW</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={handlePayLater}
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-[#5C732F] px-3 sm:px-6 py-3 sm:py-3.5 font-heading text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-md hover:bg-[#4A5D23] disabled:opacity-60 transition"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#F2C94C] shrink-0" />
              ) : (
                <Clock className="h-4 w-4 text-[#F2C94C] shrink-0" />
              )}
              <span>PAY LATER</span>
            </motion.button>
          </div>
        </form>
      </motion.div>

      {/* UPI PAYMENT MODAL */}
      <AnimatePresence>
        {showPayModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D3B14]/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.93, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.93, y: 20 }}
              className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-[#5C732F]/25 bg-[#FBF9EC] p-6 shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setShowPayModal(false)}
                className="absolute right-4 top-4 rounded-full p-2 text-[#5C732F] hover:bg-[#5C732F]/10"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="text-center">
                <span className="inline-block rounded-full bg-[#5C732F]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#3E4F1E]">
                  Order Ref: {pendingOrderCode}
                </span>
                <h2 className="mt-2 font-heading text-xl font-extrabold text-[#3E4F1E]">
                  Scan &amp; Pay ₹{totalAmount.toLocaleString("en-IN")}
                </h2>
                <p className="mt-1 text-xs text-[#4A5D23]">
                  UPI ID:{" "}
                  <strong className="text-[#3E4F1E]">{settings.upi_id}</strong>
                </p>

                <div className="mx-auto mt-5 inline-flex rounded-2xl border-2 border-[#5C732F]/35 bg-white p-4 shadow-md">
                  <QRCodeSVG
                    value={upiDeepLink}
                    size={180}
                    level="M"
                    fgColor="#2D3B14"
                  />
                </div>

                <div className="mt-4">
                  <a
                    href={upiDeepLink}
                    onClick={() => setLaunchedUpiApp(true)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#5C732F] px-5 py-3.5 font-heading text-sm font-bold text-white shadow hover:bg-[#4A5D23] transition"
                  >
                    <ExternalLink className="h-4 w-4 text-[#F2C94C]" />
                    Pay via UPI App (GPay / PhonePe / Paytm)
                  </a>
                </div>
              </div>

              {returnedFromUpi && (
                <div className="mt-4 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-center text-xs font-bold text-emerald-800">
                  Returned from UPI App! Upload your payment screenshot below to automatically submit your order.
                </div>
              )}

              <form
                onSubmit={handleConfirmOrder}
                className="mt-6 space-y-4 border-t border-[#5C732F]/15 pt-5"
              >
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#3E4F1E]">
                    Upload Payment Screenshot{" "}
                    <span className="text-[#E05A47]">*</span>
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#5C732F]/45 bg-white px-4 py-3.5 text-xs font-semibold text-[#4A5D23] hover:border-[#5C732F] transition">
                    <Upload className="h-4 w-4 text-[#5C732F]" />
                    <span className="truncate">
                      {screenshotFile
                        ? screenshotFile.name
                        : "Tap to upload payment screenshot (Required)"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setScreenshotFile(file);
                        if (file && (returnedFromUpi || launchedUpiApp)) {
                          void submitOrderWithScreenshot(file);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#3E4F1E]">
                    Transaction ID / UTR (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value.trim())}
                    placeholder="Optional UTR / Transaction Reference"
                    className="w-full rounded-xl border border-[#5C732F]/35 bg-white px-4 py-3 text-base sm:text-sm font-mono text-[#2D3B14] outline-none focus:border-[#5C732F]"
                  />
                </div>

                {submitError && (
                  <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#5C732F] px-6 py-3.5 font-heading text-sm font-bold text-white shadow-md hover:bg-[#4A5D23] disabled:opacity-60 transition"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-[#F2C94C]" />
                      Submitting Order...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-[#F2C94C]" />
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
