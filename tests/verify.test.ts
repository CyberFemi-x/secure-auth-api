import request from "supertest";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/database/db.js";
import { sendVerificationEmail } from "../src/services/mail.service.js";

// A fake mail sender, so the test can read the token
vi.mock("../src/services/mail.service.js", () => ({
  sendVerificationEmail: vi.fn(async () => {}),
}));

const account = { email: "ada@example.com", password: "a long and unusual passphrase" };
const register = () => request(app).post("/api/auth/register").send(account);
const verify = (token: string) => request(app).post("/api/auth/verify-email").send({ token });
const resend = (email: string) => request(app).post("/api/auth/resend-verification").send({ email });
const lastToken = () => vi.mocked(sendVerificationEmail).mock.lastCall![1];

describe("email verification", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("verifies an email once only", async () => {
    await register();
    const token = lastToken();

    expect((await verify(token)).status).toBe(200);
    expect((await verify(token)).status).toBe(400);
    expect((await prisma.user.findFirstOrThrow()).emailVerifiedAt).not.toBeNull();
  });

  it("stores only a hash of the token", async () => {
    await register();
    const record = await prisma.emailVerificationToken.findFirstOrThrow();

    expect(record.tokenHash).not.toBe(lastToken());
  });

  it("rejects an expired token", async () => {
    await register();
    await prisma.emailVerificationToken.updateMany({ data: { expiresAt: new Date(0) } });

    expect((await verify(lastToken())).status).toBe(400);
  });

  it("resend replaces the old token", async () => {
    await register();
    const oldToken = lastToken();
    await resend(account.email);

    expect((await verify(oldToken)).status).toBe(400);
    expect((await verify(lastToken())).status).toBe(200);
  });

  it("answers the same for an unknown email and sends nothing", async () => {
    await register();
    vi.clearAllMocks();
    const unknown = await resend("nobody@example.com");
    expect(sendVerificationEmail).not.toHaveBeenCalled();
    const known = await resend(account.email);

    expect(unknown.status).toBe(known.status);
    expect(unknown.body).toEqual(known.body);
  });
});