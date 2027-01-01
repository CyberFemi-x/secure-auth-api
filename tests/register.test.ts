import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/database/db.js";

const password = "purple river walks at noon";
const register = (body: object) => request(app).post("/api/auth/register").send(body);

beforeEach(async () => {
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("registration", () => {
  it("creates a user with a hashed password", async () => {
    const res = await register({ email: "ada@example.com", password });

    expect(res.status).toBe(202);
    const user = await prisma.user.findUniqueOrThrow({
      where: { emailNormalized: "ada@example.com" },
    });
    expect(user.passwordHash.startsWith("$argon2id$")).toBe(true);
  });

  it("answers the same for a repeat email and stores one user", async () => {
    const first = await register({ email: "ada@example.com", password });
    const second = await register({ email: "ADA@example.com", password });

    expect(second.status).toBe(first.status);
    expect(second.body).toEqual(first.body);
    expect(await prisma.user.count()).toBe(1);
  });

  it.each([
    ["a short password", { email: "bob@example.com", password: "short" }],
    ["a common password", { email: "bob@example.com", password: "passwordpassword" }],
    ["an extra role field", { email: "eve@example.com", password, role: "admin" }],
  ])("rejects %s", async (_name, body) => {
    const res = await register(body);

    expect(res.status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
  });
});