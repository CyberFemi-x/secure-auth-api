import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transport = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: false, // Mailpit on your laptop does not use TLS
});

export async function sendVerificationEmail(to: string, token: string) {
  await transport.sendMail({
    from: "Secure Auth API <no-reply@example.test>",
    to,
    subject: "Verify your email",
    text: [
      "Your verification token (valid for 24 hours, works once):",
      "",
      token,
      "",
      `Send it to POST ${env.APP_ORIGIN}/api/auth/verify-email`,
    ].join("\n"),
  });
}