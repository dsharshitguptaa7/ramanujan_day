import { NextRequest } from "next/server";
import { handleRegistrationPost } from "@/lib/registration-service";

export async function POST(request: NextRequest) {
  return handleRegistrationPost(request);
}
