import express from "express";
import helmet from "helmet";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import { authRouter } from "./routes/auth.routes.js";

export const app = express();

app.use(helmet());
app.use(express.json({ limit: "10kb" }));

app.get("/health", (_req, res) => {
  res.json({ success: true });
  
});

app.use("/api/auth", authRouter);
app.use(notFound);
app.use(errorHandler);