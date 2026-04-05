import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

export const DEMO_EMAIL = "demo@example.com";
export const DEMO_PASSWORD = "demo12345";

export async function ensureDemoUser(prisma: PrismaClient) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  return prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: { passwordHash },
    create: {
      email: DEMO_EMAIL,
      passwordHash,
    },
  });
}

async function main() {
  const prisma = new PrismaClient();

  try {
    await ensureDemoUser(prisma);
    console.log(`Demo user ready: ${DEMO_EMAIL}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
