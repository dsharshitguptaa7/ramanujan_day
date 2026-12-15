import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  return NextResponse.json(
    { success: true, admin: auth.admin },
    { status: 200 }
  );
}
