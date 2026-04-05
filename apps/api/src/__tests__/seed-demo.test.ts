import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { DEMO_EMAIL, DEMO_PASSWORD, ensureDemoUser } from "../scripts/seed-demo.js";

const prisma = new PrismaClient();

describe("ensureDemoUser", () => {
  beforeEach(async () => {
    await prisma.refreshToken.deleteMany({
      where: {
        user: {
          email: DEMO_EMAIL,
        },
      },
    });

    await prisma.task.deleteMany({
      where: {
        user: {
          email: DEMO_EMAIL,
        },
      },
    });

    await prisma.user.deleteMany({
      where: {
        email: DEMO_EMAIL,
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("creates or updates the fixed demo account with the documented password", async () => {
    const demoUser = await ensureDemoUser(prisma);

    expect(demoUser.email).toBe(DEMO_EMAIL);

    const storedUser = await prisma.user.findUnique({
      where: { email: DEMO_EMAIL },
    });

    expect(storedUser).not.toBeNull();
    expect(await bcrypt.compare(DEMO_PASSWORD, storedUser!.passwordHash)).toBe(true);
  });
});
