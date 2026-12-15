import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Event Administrator";

  if (!email || !password) {
    console.error(
      "ERROR: ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required."
    );
    process.exit(1);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("ERROR: ADMIN_EMAIL must be a valid email address.");
    process.exit(1);
  }

  if (password.length < 8) {
    console.error(
      "ERROR: ADMIN_PASSWORD must be at least 8 characters long."
    );
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.adminUser.upsert({
    where: { email },
    update: { name, passwordHash },
    create: { email, name, passwordHash },
    select: { id: true, email: true, name: true },
  });

  console.log(`Admin account ready: ${admin.name} (${admin.email})`);
}

main()
  .catch((err) => {
    console.error("Failed to create admin user:", err instanceof Error ? err.message : "Unknown error");
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
