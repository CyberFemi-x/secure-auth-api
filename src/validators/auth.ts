import { z } from "zod";

// Starter list. Expand it before deploying.
const blocked = new Set([
  "passwordpassword",
  "password12345678",
  "123456789012345",
  "qwertyuiopasdfgh",
  "iloveyouiloveyou",
  "Password123Password123",
  "0124567801234567",
  
]);

export const registerSchema = z.strictObject({
  email: z.string().trim().pipe(z.email().max(254)),
  password: z
    .string()
    .min(15, "Password must be at least 15 characters.")
    .max(128, "Password must be at most 128 characters.")
    .refine((p) => !blocked.has(p.toLowerCase()), "That password is too common."),
});