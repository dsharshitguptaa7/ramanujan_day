"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useRegistrationStatus } from "@/components/RegistrationStatusProvider";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Competitions", href: "#competitions" },
  { label: "Rules", href: "/competitions/rules" },
  { label: "Highlights", href: "#highlights" },
  { label: "Schedule", href: "#schedule" },
  { label: "Certificates", href: "/certificate" },
  { label: "Register", href: "#register" },
];

export function Navbar() {
  const { isClosed } = useRegistrationStatus();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock background scroll and close on Escape when mobile menu is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const handleMobileNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    setMobileOpen(false);
    if (href.startsWith("#")) {
      e.preventDefault();
      const targetId = href.slice(1);
      requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled || mobileOpen
          ? "bg-[#080D1B]/95 backdrop-blur-md border-b border-[#D6AE55]/15"
          : "bg-transparent"
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 py-3.5 lg:px-10 lg:py-4"
      >
        {/* Brand Monogram */}
        <a
          href="#"
          className="group flex items-center gap-2.5 sm:gap-3 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE55] rounded-sm"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#D6AE55]/45 bg-[#10182B] font-serif text-lg font-semibold text-[#D6AE55] transition-colors group-hover:border-[#D6AE55]">
            ∞
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-serif text-sm sm:text-base font-semibold tracking-wider text-[#F5F3ED] truncate">
              RAMANUJAN DAY 2026
            </span>
            <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.2em] text-[#A6ADC0] uppercase truncate">
              CSJMU · Dept. of Mathematics
            </span>
          </div>
        </a>

        {/* Desktop Links (lg+ so 768px tablets use clean mobile drawer without crowding) */}
        <div className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#A6ADC0] transition-colors hover:text-[#F5F3ED] focus:outline-none focus-visible:text-[#D6AE55] whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
          {isClosed ? (
            <span className="rounded-sm border border-[#D6AE55]/30 bg-[#10182B]/70 px-4 py-2.5 font-mono text-xs font-medium tracking-widest text-[#A6ADC0] uppercase whitespace-nowrap">
              Registration Closed
            </span>
          ) : (
            <a
              href="#register"
              className="rounded-sm border border-[#D6AE55]/60 bg-[#D6AE55]/10 px-4 py-2.5 font-mono text-xs font-medium tracking-widest text-[#D6AE55] uppercase transition-all hover:bg-[#D6AE55] hover:text-[#080D1B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE55] whitespace-nowrap"
            >
              Participate
            </a>
          )}
        </div>

        {/* Mobile / Tablet Menu Button (min 44x44px touch target) */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={
            mobileOpen ? "Close navigation menu" : "Open navigation menu"
          }
          className="lg:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-[#D6AE55]/35 bg-[#10182B]/90 text-[#F5F3ED] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE55]"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </nav>

      {/* Mobile / Tablet Backdrop & Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
              className="lg:hidden fixed inset-x-0 top-[68px] bottom-0 z-30 bg-[#080D1B]/75 backdrop-blur-sm"
            />
            <motion.div
              id="mobile-nav-drawer"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="lg:hidden relative z-40 max-h-[calc(100dvh-68px)] overflow-y-auto border-b border-[#D6AE55]/25 bg-[#080D1B]/98 backdrop-blur-lg"
            >
              <div className="flex flex-col space-y-1 px-4 sm:px-6 py-4">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleMobileNavClick(e, link.href)}
                    className="flex min-h-[44px] items-center rounded-sm px-3 py-2.5 text-base font-medium text-[#F5F3ED] transition-colors hover:bg-[#10182B] hover:text-[#D6AE55]"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="pt-3 border-t border-[#D6AE55]/15">
                  {isClosed ? (
                    <span className="flex min-h-[44px] w-full items-center justify-center rounded-sm border border-[#D6AE55]/30 bg-[#10182B]/70 px-4 py-3 text-center font-mono text-xs font-semibold tracking-widest text-[#A6ADC0] uppercase">
                      Registration Closed
                    </span>
                  ) : (
                    <a
                      href="#register"
                      onClick={(e) => handleMobileNavClick(e, "#register")}
                      className="flex min-h-[44px] w-full items-center justify-center rounded-sm bg-[#D6AE55] px-4 py-3 text-center font-mono text-xs font-semibold tracking-widest text-[#080D1B] uppercase"
                    >
                      Register for Competitions
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
