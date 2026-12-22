import Link from "next/link";
import { Coffee } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#D4AF37]/20 bg-[#0B1F3A] text-slate-300">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]">
            <Coffee className="h-5 w-5" />
          </div>
          <div>
            <p className="font-heading text-sm font-bold text-white">
              Chayappodi Donation Programme
            </p>
            <p className="text-xs text-slate-400">
              Brewing hope, community &amp; nourishment — one packet at a time.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
          <Link href="/" className="hover:text-[#D4AF37] transition">
            Home
          </Link>
          <Link href="/donate" className="hover:text-[#D4AF37] transition">
            Click to Donate
          </Link>
          <Link href="/track" className="hover:text-[#D4AF37] transition">
            Track Your Order
          </Link>
          <Link href="/admin" className="hover:text-[#D4AF37] transition">
            Admin Portal
          </Link>
        </div>

        <p className="text-xs text-slate-400">
          &copy; {new Date().getFullYear()} Chayappodi Programme
        </p>
      </div>
    </footer>
  );
}
