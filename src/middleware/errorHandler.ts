import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../utils/errors.js";

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ success: false, message: "Not found." });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    res.status(err.status).json({ success: false, message: err.message });
    return;
  }

  if (err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ success: false, message: "Invalid request." });
    return;
  }

  console.error(err.name, err.stack);
  res.status(500).json({ success: false, message: "Something went wrong." });
};