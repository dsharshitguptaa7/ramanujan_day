import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const contacts = await prisma.whatsAppContact.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        name: true,
        role: true,
        phoneNumber: true,
        category: true,
        description: true,
        displayOrder: true,
      },
    });

    return NextResponse.json(
      { success: true, data: contacts },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to load WhatsApp contacts." },
      { status: 500 }
    );
  }
}
