import { Router } from "express";
import { z } from "zod";
import { registerSchema } from "../validators/auth.js";
import { registerUser } from "../services/auth.service.js";
import { resendVerification, verifyEmail } from "../services/verification.service.js";

export const authRouter = Router();

const verifySchema = z.strictObject({ token: z.string().min(1).max(100) });
const resendSchema = z.strictObject({ email: registerSchema.shape.email });

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: parsed.error.issues[0]?.message });
    return;
  }

  await registerUser(parsed.data.email, parsed.data.password);
  res.status(202).json({ success: true, message: "Check your email to continue." });
});

authRouter.post("/verify-email", async (req, res) => {
  const parsed = verifySchema.safeParse(req.body);
  if (!parsed.success || !(await verifyEmail(parsed.data.token))) {
    res.status(400).json({ success: false, message: "That token is invalid or has expired." });
    return;
  }

  res.json({ success: true, message: "Email verified." });
});

authRouter.post("/resend-verification", async (req, res) => {
  const parsed = resendSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: "Enter a valid email address." });
    return;
  }

  await resendVerification(parsed.data.email);
  res.status(202).json({
    success: true,
    message: "If that account needs verification, an email is on its way.",
  });
});