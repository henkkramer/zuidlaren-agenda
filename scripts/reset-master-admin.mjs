import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword, normalizeCredentialLogin } from "../lib/password-auth.ts";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("DATABASE_URL is required.");
    process.exitCode = 1;
    return;
  }

  const username = normalizeCredentialLogin(process.env.SEED_ADMIN_USERNAME ?? "") || "admin";
  const password = randomBytes(24).toString("base64url");
  const passwordHash = hashPassword(password);
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const [admin] = await tx.user.updateManyAndReturn({
        where: { credentialLogin: username, isAdmin: true, disabledAt: null },
        data: { passwordHash, mustChangePassword: true },
        select: { id: true },
      });
      if (!admin) return false;

      await tx.auditLog.create({
        data: {
          action: "operator.admin.password.reset",
          targetId: admin.id,
          targetType: "User",
        },
      });
      return true;
    });

    if (!updated) {
      console.error("No active admin with that login. Check SEED_ADMIN_USERNAME.");
      process.exitCode = 1;
      return;
    }

    console.log(`Admin login: ${username}\nTemporary password: ${password}`);
  } catch (error) {
    const code = typeof error?.code === "string" && /^P\d{4}$/.test(error.code) ? ` (${error.code})` : "";
    console.error(`Could not reset the admin password${code}. Check the database connection and schema.`);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

await main();
