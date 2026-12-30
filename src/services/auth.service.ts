import { prisma } from "../database/db.js";
import { Prisma } from "../generated/prisma/client.js";
import { hashPassword } from "./password.service.js";

export async function registerUser(email: string, password: string) {
  const passwordHash = await hashPassword(password);

  try {
    await prisma.user.create({
      data: { email, emailNormalized: email.toLowerCase(), passwordHash },
    });
  } catch (err) {
    // P2002 = email already exists. Stay silent so nobody can tell.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") return;
    throw err;
  }
}