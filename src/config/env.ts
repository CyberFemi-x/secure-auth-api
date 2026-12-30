import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  PORT: z.coerce.number().int().positive(),
  APP_ORIGIN: z.url(),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().int().positive(),
});

const result = schema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid settings:\n" + z.prettifyError(result.error));
  process.exit(1);
}

export const env = result.data;