"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Competitions", href: "#competitions" },
  { label: "Highlights", href: "#highlights" },
  { label: "Schedule", href: "#schedule" },
  { label: "Register", href: "#register" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-[#080D1B]/90 backdrop-blur-md border-b border-[#D6AE55]/15"
          : "bg-transparent"
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10"
      >
        {/* Brand Monogram */}
        <a
          href="#"
          className="group flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE55] rounded-sm"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#D6AE55]/45 bg-[#10182B] font-serif text-lg font-semibold text-[#D6AE55] transition-colors group-hover:border-[#D6AE55]">
            ∞
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-base font-semibold tracking-wider text-[#F5F3ED]">
              RAMANUJAN DAY 2026
            </span>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase">
              CSJMU · Dept. of Mathematics
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#A6ADC0] transition-colors hover:text-[#F5F3ED] focus:outline-none focus-visible:text-[#D6AE55]"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#register"
            className="rounded-sm border border-[#D6AE55]/60 bg-[#D6AE55]/10 px-4 py-2 font-mono text-xs font-medium tracking-widest text-[#D6AE55] uppercase transition-all hover:bg-[#D6AE55] hover:text-[#080D1B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE55]"
          >
            Participate
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="md:hidden flex h-10 w-10 items-center justify-center rounded-sm border border-[#D6AE55]/30 bg-[#10182B]/80 text-[#F5F3ED] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE55]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="md:hidden overflow-hidden border-b border-[#D6AE55]/20 bg-[#080D1B]/95 backdrop-blur-lg"
          >
            <div className="flex flex-col space-y-1 px-6 py-5">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={handleLinkClick}
                  className="rounded-sm px-3 py-2.5 text-base font-medium text-[#F5F3ED] transition-colors hover:bg-[#10182B] hover:text-[#D6AE55]"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 border-t border-[#D6AE55]/15">
                <a
                  href="#register"
                  onClick={handleLinkClick}
                  className="block w-full rounded-sm bg-[#D6AE55] px-4 py-3 text-center font-mono text-xs font-semibold tracking-widest text-[#080D1B] uppercase"
                >
                  Register for Competitions
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
