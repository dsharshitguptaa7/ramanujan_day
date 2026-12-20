import "dotenv/config";
import readline from "node:readline";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const BCRYPT_ROUNDS = 12; // Matches src/lib/admin-auth.ts
const MIN_PASSWORD_LENGTH = 8;

const prisma = new PrismaClient();

let nonTtyLines: string[] | null = null;
let nonTtyIndex = 0;

async function readNonTtyLine(question: string): Promise<string> {
  process.stdout.write(question);
  if (nonTtyLines === null) {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    nonTtyLines = Buffer.concat(chunks).toString("utf8").split(/\r?\n/);
  }
  const line = nonTtyLines[nonTtyIndex] ?? "";
  nonTtyIndex += 1;
  return line;
}

function promptLine(question: string): Promise<string> {
  if (!process.stdin.isTTY) {
    return readNonTtyLine(question);
  }
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

function promptHidden(question: string): Promise<string> {
  if (!process.stdin.isTTY) {
    return readNonTtyLine(question);
  }

  return new Promise((resolve, reject) => {
    process.stdout.write(question);
    const stdin = process.stdin;
    const wasRaw = stdin.isRaw;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    let input = "";

    const cleanup = () => {
      stdin.removeListener("data", onData);
      stdin.setRawMode(Boolean(wasRaw));
      stdin.pause();
    };

    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n") {
          cleanup();
          process.stdout.write("\n");
          resolve(input);
          return;
        }
        if (ch === "\u0003") {
          // Ctrl+C
          cleanup();
          process.stdout.write("\nOperation cancelled.\n");
          reject(new Error("ABORTED"));
          return;
        }
        if (ch === "\u0008" || ch === "\u007f") {
          // Backspace / Delete
          if (input.length > 0) {
            input = input.slice(0, -1);
          }
          continue;
        }
        // Ignore other control characters
        if (ch.charCodeAt(0) >= 32) {
          input += ch;
        }
      }
    };

    stdin.on("data", onData);
  });
}

export async function main() {
  console.log("=== RAMANUJAN DAY 2026 — Admin Password Reset (CLI) ===\n");

  const rawEmail = await promptLine("Admin email address: ");
  const email = rawEmail.trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("ERROR: Please enter a valid admin email address.");
    process.exitCode = 1;
    return;
  }

  const admin = await prisma.adminUser.findUnique({
    where: { email },
    select: { id: true, email: true, name: true },
  });

  if (!admin) {
    console.error(`ERROR: No admin account found for "${email}".`);
    process.exitCode = 1;
    return;
  }

  console.log(`Found admin account: ${admin.name} (${admin.email})`);

  const newPassword = await promptHidden(
    `New password (min ${MIN_PASSWORD_LENGTH} characters, hidden): `
  );

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    console.error(
      `ERROR: Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
    );
    process.exitCode = 1;
    return;
  }

  const confirmPassword = await promptHidden(
    "Confirm new password (hidden): "
  );

  if (newPassword !== confirmPassword) {
    console.error("ERROR: Passwords do not match. No changes were made.");
    process.exitCode = 1;
    return;
  }

  const confirmation = (
    await promptLine(
      `Update password and invalidate all active sessions for ${admin.email}? (yes/no): `
    )
  )
    .trim()
    .toLowerCase();

  if (confirmation !== "yes" && confirmation !== "y") {
    console.log("Aborted. No changes were made to the database.");
    return;
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

  const result = await prisma.$transaction(
    async (tx) => {
      await tx.adminUser.update({
        where: { id: admin.id },
        data: { passwordHash },
      });

      const deletedSessions = await tx.adminSession.deleteMany({
        where: { adminId: admin.id },
      });

      return { invalidatedSessions: deletedSessions.count };
    },
    { maxWait: 10000, timeout: 20000 }
  );

  console.log(
    `\nSUCCESS: Password updated for ${admin.email}. Invalidated ${result.invalidatedSessions} active session(s).`
  );
}

main()
  .catch((err) => {
    if (err instanceof Error && err.message === "ABORTED") {
      process.exitCode = 130;
      return;
    }
    console.error(
      "ERROR: Failed to reset admin password:",
      err instanceof Error ? err.message : "Unknown error"
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
