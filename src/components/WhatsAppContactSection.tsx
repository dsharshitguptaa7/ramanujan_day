"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/team-validation";
import {
  cardRevealVariant,
  EDITORIAL_EASE,
  fadeUpVariant,
  staggerContainerVariant,
} from "@/lib/animations";

interface PublicContact {
  id: string;
  name: string;
  role: string | null;
  phoneNumber: string;
  category: string;
  description: string | null;
}

export function WhatsAppContactSection() {
  const prefersReducedMotion = useReducedMotion();
  const [contacts, setContacts] = useState<PublicContact[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/public/contacts", { cache: "no-store" })
      .then((res) => res.json())
      .then((json: { success?: boolean; data?: PublicContact[] }) => {
        if (!active) return;
        if (json.success && json.data) {
          setContacts(json.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="contact"
      className="relative py-24 sm:py-28 px-6 lg:px-10 border-t border-[#D6AE55]/15 bg-[#10182B]/35"
    >
      <div className="mx-auto max-w-6xl space-y-12">
        <motion.div
          variants={fadeUpVariant}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="text-center max-w-2xl mx-auto space-y-4"
        >
          <p className="font-mono text-xs tracking-[0.25em] text-[#D6AE55] uppercase">
            08 · Direct Query Support
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F5F3ED]">
            HAVE A QUESTION?
          </h2>
          <p className="text-base sm:text-lg leading-relaxed text-[#A6ADC0]">
            We&apos;re here to help! Reach out to our organizing team directly
            on WhatsApp for any queries related to Ramanujan Day 2026.
          </p>
        </motion.div>

        {!loaded ? (
          <div className="rounded-sm border border-[#D6AE55]/15 bg-[#080D1B]/60 p-10 text-center font-mono text-xs text-[#A6ADC0]">
            Loading query contacts...
          </div>
        ) : contacts.length === 0 ? (
          <div className="rounded-sm border border-[#D6AE55]/20 bg-[#080D1B]/80 p-10 text-center space-y-2 max-w-2xl mx-auto">
            <p className="font-serif text-2xl text-[#F5F3ED]">
              Coordinator Contacts Coming Soon
            </p>
            <p className="text-sm text-[#A6ADC0]">
              WhatsApp helpdesk contacts will be published here by the
              Department of Mathematics.
            </p>
          </div>
        ) : (
          <motion.div
            variants={staggerContainerVariant}
            initial={prefersReducedMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {contacts.map((c) => (
              <motion.article
                key={c.id}
                variants={cardRevealVariant}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : {
                        y: -4,
                        transition: { duration: 0.25, ease: EDITORIAL_EASE },
                      }
                }
                className="rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] p-6 flex flex-col justify-between space-y-5 hover:border-[#D6AE55]/60 transition-colors"
              >
                <div className="space-y-2">
                  <span className="inline-block rounded-sm border border-[#65B8FF]/30 bg-[#10182B] px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#65B8FF] uppercase">
                    {c.category}
                  </span>
                  <h3 className="font-serif text-2xl font-semibold text-[#F5F3ED] pt-1">
                    {c.name}
                  </h3>
                  {c.role && (
                    <p className="text-xs font-medium text-[#D6AE55]">
                      {c.role}
                    </p>
                  )}
                  {c.description && (
                    <p className="text-sm leading-relaxed text-[#A6ADC0] pt-1">
                      {c.description}
                    </p>
                  )}
                </div>

                <a
                  href={buildWhatsAppUrl(c.phoneNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#D6AE55] px-5 py-3 font-mono text-xs font-semibold tracking-wider text-[#080D1B] uppercase transition-colors hover:bg-[#e2be6c]"
                >
                  <MessageCircle className="h-4 w-4" />
                  CHAT ON WHATSAPP
                </a>
              </motion.article>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
