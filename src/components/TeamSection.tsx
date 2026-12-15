"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { UserCheck, Users } from "lucide-react";
import {
  cardRevealVariant,
  EDITORIAL_EASE,
  fadeUpVariant,
  staggerContainerVariant,
} from "@/lib/animations";

interface PublicFaculty {
  id: string;
  name: string;
  designation: string | null;
  department: string | null;
  role: string | null;
  photoUrl: string | null;
  bio: string | null;
}

interface PublicStudent {
  id: string;
  name: string;
  course: string | null;
  year: string | null;
  role: string | null;
  photoUrl: string | null;
  bio: string | null;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function TeamSection() {
  const prefersReducedMotion = useReducedMotion();
  const [faculty, setFaculty] = useState<PublicFaculty[]>([]);
  const [students, setStudents] = useState<PublicStudent[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/public/team", { cache: "no-store" })
      .then((res) => res.json())
      .then(
        (json: {
          success?: boolean;
          data?: { faculty: PublicFaculty[]; students: PublicStudent[] };
        }) => {
          if (!active) return;
          if (json.success && json.data) {
            setFaculty(json.data.faculty);
            setStudents(json.data.students);
          }
        }
      )
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const hasAny = faculty.length > 0 || students.length > 0;

  return (
    <section
      id="team"
      className="relative py-24 sm:py-28 px-6 lg:px-10 border-t border-[#D6AE55]/15 bg-[#080D1B]"
    >
      <div className="mx-auto max-w-7xl space-y-16">
        <motion.div
          variants={fadeUpVariant}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="max-w-3xl space-y-3"
        >
          <p className="font-mono text-xs tracking-[0.25em] text-[#D6AE55] uppercase">
            07 · Meet the Organizing Team
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F5F3ED]">
            THE MINDS BEHIND RAMANUJAN DAY 2026
          </h2>
          <p className="text-base text-[#A6ADC0]">
            Department of Mathematics, School of Basic Sciences, Chhatrapati
            Shahu Ji Maharaj University, Kanpur.
          </p>
        </motion.div>

        {!loaded ? (
          <div className="rounded-sm border border-[#D6AE55]/15 bg-[#10182B]/40 p-10 text-center font-mono text-xs text-[#A6ADC0]">
            Loading organizing team...
          </div>
        ) : !hasAny ? (
          <div className="rounded-sm border border-[#D6AE55]/20 bg-[#10182B]/50 p-10 text-center space-y-2">
            <p className="font-serif text-2xl text-[#F5F3ED]">
              Organizing Team Directory
            </p>
            <p className="text-sm text-[#A6ADC0]">
              Faculty and student organizer profiles will be published here by
              the Department of Mathematics.
            </p>
          </div>
        ) : (
          <div className="space-y-16">
            {/* Faculty Organizing Team */}
            {faculty.length > 0 && (
              <div className="space-y-7">
                <div className="flex items-center gap-3 border-b border-[#D6AE55]/20 pb-3">
                  <UserCheck className="h-5 w-5 text-[#D6AE55]" />
                  <h3 className="font-mono text-sm tracking-[0.22em] text-[#D6AE55] uppercase">
                    FACULTY ORGANIZING TEAM
                  </h3>
                </div>

                <motion.div
                  variants={staggerContainerVariant}
                  initial={prefersReducedMotion ? "visible" : "hidden"}
                  whileInView="visible"
                  viewport={{ once: true, margin: "-60px" }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {faculty.map((member) => (
                    <motion.article
                      key={member.id}
                      variants={cardRevealVariant}
                      whileHover={
                        prefersReducedMotion
                          ? undefined
                          : {
                              y: -4,
                              transition: { duration: 0.25, ease: EDITORIAL_EASE },
                            }
                      }
                      className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-6 flex flex-col justify-between space-y-4 hover:border-[#D6AE55]/55 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        {member.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={member.photoUrl}
                            alt={member.name}
                            className="h-16 w-16 rounded-sm object-cover border border-[#D6AE55]/40 shrink-0"
                          />
                        ) : (
                          <div className="h-16 w-16 rounded-sm border border-[#D6AE55]/40 bg-[#080D1B] flex items-center justify-center font-serif text-xl font-semibold text-[#D6AE55] shrink-0">
                            {getInitials(member.name)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="font-serif text-2xl font-semibold text-[#F5F3ED]">
                            {member.name}
                          </h4>
                          {member.designation && (
                            <p className="text-xs font-medium text-[#65B8FF]">
                              {member.designation}
                            </p>
                          )}
                          {member.department && (
                            <p className="text-xs text-[#A6ADC0] mt-0.5">
                              {member.department}
                            </p>
                          )}
                        </div>
                      </div>

                      {member.role && (
                        <p className="font-mono text-xs text-[#D6AE55] border-t border-[#D6AE55]/15 pt-3">
                          {member.role}
                        </p>
                      )}

                      {member.bio && (
                        <p className="text-sm leading-relaxed text-[#A6ADC0]">
                          {member.bio}
                        </p>
                      )}
                    </motion.article>
                  ))}
                </motion.div>
              </div>
            )}

            {/* Student Organizing Team */}
            {students.length > 0 && (
              <div className="space-y-7">
                <div className="flex items-center gap-3 border-b border-[#65B8FF]/20 pb-3">
                  <Users className="h-5 w-5 text-[#65B8FF]" />
                  <h3 className="font-mono text-sm tracking-[0.22em] text-[#65B8FF] uppercase">
                    STUDENT ORGANIZING TEAM
                  </h3>
                </div>

                <motion.div
                  variants={staggerContainerVariant}
                  initial={prefersReducedMotion ? "visible" : "hidden"}
                  whileInView="visible"
                  viewport={{ once: true, margin: "-60px" }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {students.map((member) => (
                    <motion.article
                      key={member.id}
                      variants={cardRevealVariant}
                      whileHover={
                        prefersReducedMotion
                          ? undefined
                          : {
                              y: -4,
                              transition: { duration: 0.25, ease: EDITORIAL_EASE },
                            }
                      }
                      className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-6 flex flex-col justify-between space-y-4 hover:border-[#D6AE55]/55 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        {member.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={member.photoUrl}
                            alt={member.name}
                            className="h-16 w-16 rounded-sm object-cover border border-[#65B8FF]/40 shrink-0"
                          />
                        ) : (
                          <div className="h-16 w-16 rounded-sm border border-[#65B8FF]/40 bg-[#080D1B] flex items-center justify-center font-serif text-xl font-semibold text-[#65B8FF] shrink-0">
                            {getInitials(member.name)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="font-serif text-2xl font-semibold text-[#F5F3ED]">
                            {member.name}
                          </h4>
                          {(member.course || member.year) && (
                            <p className="text-xs font-medium text-[#65B8FF]">
                              {[member.course, member.year]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                        </div>
                      </div>

                      {member.role && (
                        <p className="font-mono text-xs text-[#D6AE55] border-t border-[#D6AE55]/15 pt-3">
                          {member.role}
                        </p>
                      )}

                      {member.bio && (
                        <p className="text-sm leading-relaxed text-[#A6ADC0]">
                          {member.bio}
                        </p>
                      )}
                    </motion.article>
                  ))}
                </motion.div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
