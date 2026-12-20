import { connection } from "next/server";
import { getRegistrationStatus } from "@/lib/registration-deadline";
import { RamanujanPageClient } from "@/components/RamanujanPageClient";

export const instant = false;

export default async function HomePage() {
  await connection();
  const status = getRegistrationStatus();

  return (
    <RamanujanPageClient
      initialServerTimeMs={status.serverTimeMs}
      initialIsClosed={status.isClosed}
    />
  );
}
