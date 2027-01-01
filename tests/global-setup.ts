import { execSync } from "node:child_process";

export default function setup() {
  // Safety: tests delete data, so only allow a test database.
  if (!process.env.DATABASE_URL?.endsWith("_test")) {
    throw new Error("Refusing to run: DATABASE_URL is not a test database.");
  }
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
}