"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  getRemainingTime,
  isCompetitionRegistrationClosed,
  REGISTRATION_DEADLINE_MS,
  type CountdownTime,
} from "@/lib/registration-deadline";

interface RegistrationStatusContextValue {
  isClosed: boolean;
  isCompetitionClosed: (competition: string) => boolean;
  remaining: CountdownTime;
  markClosed: () => void;
}

const RegistrationStatusContext =
  createContext<RegistrationStatusContextValue | null>(null);

interface RegistrationStatusProviderProps {
  initialServerTimeMs: number;
  initialIsClosed: boolean;
  children: ReactNode;
}

export function RegistrationStatusProvider({
  initialServerTimeMs,
  initialIsClosed,
  children,
}: RegistrationStatusProviderProps) {
  const [serverNowMs, setServerNowMs] = useState<number>(initialServerTimeMs);
  const [forcedClosed, setForcedClosed] = useState<boolean>(initialIsClosed);

  const anchorRef = useRef<{ baseServerMs: number; basePerfMs: number } | null>(
    null
  );

  const markClosed = useCallback(() => {
    setForcedClosed(true);
    setServerNowMs(REGISTRATION_DEADLINE_MS);
  }, []);

  useEffect(() => {
    if (initialIsClosed || forcedClosed) return;

    anchorRef.current = {
      baseServerMs: initialServerTimeMs,
      basePerfMs: performance.now(),
    };

    const tick = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;
      const elapsed = Math.max(0, performance.now() - anchor.basePerfMs);
      const nextServerMs = anchor.baseServerMs + elapsed;
      setServerNowMs(nextServerMs);
      if (nextServerMs >= REGISTRATION_DEADLINE_MS) {
        setForcedClosed(true);
      }
    };

    const intervalId = window.setInterval(tick, 1000);

    const handleVisibilityChange = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/registration-status", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          isClosed?: boolean;
          serverTimeMs?: number;
        };
        if (typeof data.serverTimeMs === "number") {
          anchorRef.current = {
            baseServerMs: data.serverTimeMs,
            basePerfMs: performance.now(),
          };
          setServerNowMs(data.serverTimeMs);
        }
        if (data.isClosed) {
          setForcedClosed(true);
        }
      } catch {
        // Ignore transient network errors; monotonic timer continues.
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [initialServerTimeMs, initialIsClosed, forcedClosed]);

  const value = useMemo<RegistrationStatusContextValue>(() => {
    const remaining = forcedClosed
      ? {
          totalMs: 0,
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isClosed: true,
        }
      : getRemainingTime(serverNowMs);

    return {
      isClosed: forcedClosed || remaining.isClosed,
      isCompetitionClosed: (competition: string) =>
        forcedClosed ||
        remaining.isClosed ||
        isCompetitionRegistrationClosed(competition, serverNowMs),
      remaining,
      markClosed,
    };
  }, [forcedClosed, serverNowMs, markClosed]);

  return (
    <RegistrationStatusContext.Provider value={value}>
      {children}
    </RegistrationStatusContext.Provider>
  );
}

export function useRegistrationStatus(): RegistrationStatusContextValue {
  const ctx = useContext(RegistrationStatusContext);
  if (!ctx) {
    throw new Error(
      "useRegistrationStatus must be used within a RegistrationStatusProvider"
    );
  }
  return ctx;
}
