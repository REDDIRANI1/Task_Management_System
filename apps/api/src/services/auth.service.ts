import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { config } from "../config.js";
import { AuthPayload } from "../types.js";

const prisma = new PrismaClient();

function generateAccessToken(userId: string): string {
  const payload: AuthPayload = { userId };
  return jwt.sign(payload, config.jwtSecret, { expiresIn: config.accessTokenExpiry as jwt.SignOptions["expiresIn"] });
}

async function generateRefreshToken(userId: string): Promise<string> {
  const token = crypto.randomBytes(40).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt: new Date(Date.now() + config.refreshTokenExpiry),
    },
  });

  return token;
}

export async function register(email: string, password: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(400, "Email already registered");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, passwordHash },
  });

  const accessToken = generateAccessToken(user.id);
  const refreshToken = await generateRefreshToken(user.id);
  return { accessToken, refreshToken };
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, "Invalid email or password");
  }

  const accessToken = generateAccessToken(user.id);
  const refreshToken = await generateRefreshToken(user.id);
  return { accessToken, refreshToken };
}

export async function refresh(token: string) {
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const stored = await prisma.refreshToken.findFirst({
    where: {
      tokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  if (!stored) {
    throw new AppError(401, "Invalid or expired refresh token");
  }

  const accessToken = generateAccessToken(stored.userId);
  return { accessToken };
}

export async function logout(token: string) {
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const stored = await prisma.refreshToken.findFirst({
    where: { tokenHash, revokedAt: null },
  });

  if (stored) {
    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });
  }
}

export class AppError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
  }
}
