import { createHash, randomBytes } from "node:crypto";
import { prisma } from "../database/db.js";
import { sendVerificationEmail } from "./mail.service.js";

const TOKEN_LIFETIME_MS = 24 * 60 * 60 * 1000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function issueVerificationToken(userId: string, email: string) {
  const token = randomBytes(32).toString("base64url");

  await prisma.$transaction([
    // Any older unused token stops working
    prisma.emailVerificationToken.deleteMany({ where: { userId, usedAt: null } }),
    prisma.emailVerificationToken.create({
      data: {
        userId,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + TOKEN_LIFETIME_MS),
      },
    }),
  ]);

  // Not awaited, so the reply is not held up by the mail server
  sendVerificationEmail(email, token).catch((error) => {
    console.error("Could not send verification email:", error.message);
  });
}

export async function verifyEmail(token: string) {
  const tokenHash = hashToken(token);

  return prisma.$transaction(async (tx) => {
    // Marks the token used only if it is unused and not expired
    const claimed = await tx.emailVerificationToken.updateMany({
      where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (claimed.count !== 1) return false;

    const record = await tx.emailVerificationToken.findUniqueOrThrow({ where: { tokenHash } });
    await tx.user.update({
      where: { id: record.userId },
      data: { emailVerifiedAt: new Date() },
    });
    return true;
  });
}

export async function resendVerification(email: string) {
  const user = await prisma.user.findUnique({
    where: { emailNormalized: email.toLowerCase() },
  });

  // Do nothing for unknown, verified or blocked accounts
  if (!user || user.emailVerifiedAt || user.status !== "ACTIVE") return;

  await issueVerificationToken(user.id, user.email);
}