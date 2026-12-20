import { NextResponse } from "next/server";
import { getRegistrationStatus } from "@/lib/registration-deadline";

export async function GET() {
  return NextResponse.json(getRegistrationStatus(), {
    status: 200,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
