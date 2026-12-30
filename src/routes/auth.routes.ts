import { Router } from "express";
import { registerSchema } from "../validators/auth.js";
import { registerUser } from "../services/auth.service.js";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const input = registerSchema.safeParse(req.body);

  if (!input.success) {
    res.status(400).json({ success: false, message: input.error.issues[0]?.message });
    return;
  }

  await registerUser(input.data.email, input.data.password);
  res.status(202).json({ success: true, message: "Check your email to continue." });
});