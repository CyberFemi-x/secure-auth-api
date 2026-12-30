import express from "express";
import helmet from "helmet";

export const app = express();

app.use(helmet());
app.use(express.json({ limit: "10kb" }));

app.get("/health", (_req, res) => {
  res.json({ success: true });
});