"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Coffee, Menu, X, HeartHandshake, PackageSearch, ShieldCheck } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home", icon: Coffee },
  { href: "/donate", label: "Donate", icon: HeartHandshake },
  { href: "/track", label: "Track Order", icon: PackageSearch },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // On the home poster page, keep the screen pure like the mockup (admin icon is placed at the top-right of the poster)
  if (pathname === "/") {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#5C732F]/20 bg-[#FBF9EC]/90 backdrop-blur-md text-[#2D3B14] shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <motion.div
            whileHover={{ rotate: 12, scale: 1.08 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5C732F] text-[#FBF9EC] shadow-md shadow-[#5C732F]/25"
          >
            <Coffee className="h-4 w-4" />
          </motion.div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-heading text-base font-extrabold tracking-tight text-[#3E4F1E] leading-none">
                Chayappodi
              </span>
              <span className="rounded-md bg-[#E05A47] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                3.0
              </span>
            </div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#5C732F]">
              Noorul Hidaya
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "text-white"
                    : "text-[#3E4F1E] hover:bg-[#5C732F]/10"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#5C732F] shadow-sm"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
          <Link
            href="/admin"
            title="Admin Portal"
            aria-label="Admin Portal"
            className={`ml-1 flex h-9 w-9 items-center justify-center rounded-full border transition ${
              pathname === "/admin"
                ? "border-[#5C732F] bg-[#5C732F] text-white"
                : "border-[#5C732F]/25 bg-white text-[#5C732F] hover:bg-[#5C732F]/10"
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>
        </nav>

        {/* Mobile Actions: Admin Icon + Menu Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/admin"
            title="Admin Portal"
            aria-label="Admin Portal"
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
              pathname === "/admin"
                ? "border-[#5C732F] bg-[#5C732F] text-white"
                : "border-[#5C732F]/25 bg-white text-[#5C732F]"
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="rounded-xl border border-[#5C732F]/25 p-2 text-[#3E4F1E] hover:bg-[#5C732F]/10 transition"
            aria-label="Toggle Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-[#5C732F]/15 bg-[#FBF9EC] md:hidden"
          >
            <div className="flex flex-col gap-1.5 px-4 py-3">
              {navLinks.map((link) => {
                const active = pathname === link.href;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      active
                        ? "bg-[#5C732F] text-white"
                        : "text-[#3E4F1E] hover:bg-[#5C732F]/10"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
