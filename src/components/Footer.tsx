"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Coffee } from "lucide-react";

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/donate") {
    return null;
  }

  return (
    <footer className="border-t border-[#5C732F]/20 bg-[#3E4F1E] text-[#FBF9EC]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8B838]/20 text-[#E8B838]">
            <Coffee className="h-5 w-5" />
          </div>
          <div>
            <p className="font-heading text-sm font-bold text-white">
              Noorul Hidaya Chayappodi Challenge 3.0
            </p>
            <p className="text-xs text-[#F3EED6]/80">
              Noorul Hidaya Islamic Academy, Pattambi
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
          <Link href="/" className="hover:text-[#E8B838] transition">
            Home
          </Link>
          <Link href="/donate" className="hover:text-[#E8B838] transition">
            Click to Donate
          </Link>
          <Link href="/track" className="hover:text-[#E8B838] transition">
            Track Your Order
          </Link>
          <Link href="/admin" className="hover:text-[#E8B838] transition">
            Admin Portal
          </Link>
        </div>

        <p className="text-xs text-[#F3EED6]/70">
          &copy; {new Date().getFullYear()} Chayappodi Programme
        </p>
      </div>
    </footer>
  );
}
