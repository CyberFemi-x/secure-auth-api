import express from "express";
import helmet from "helmet";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
export const app = express();

app.use(helmet());
app.use(express.json({ limit: "10kb" }));

app.get("/health", (_req, res) => {
  res.json({ success: true });
  
});

app.use(notFound);
app.use(errorHandler);