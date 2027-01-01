import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../database/db.js";
import { hashPassword } from "./password.service.js";
import { issueVerificationToken } from "./verification.service.js";

export async function registerUser(email: string, password: string) {
  const passwordHash = await hashPassword(password);

  try {
    const user = await prisma.user.create({
      data: { email, emailNormalized: email.toLowerCase(), passwordHash },
    });
    await issueVerificationToken(user.id, user.email);
  } catch (error) {
    // P2002 = email already registered. Stay quiet so nobody can tell.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return;
    throw error;
  }
}