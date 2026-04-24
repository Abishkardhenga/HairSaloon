import type { NextFunction, Request, Response } from "express";

export class AppError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}

export function errorMiddleware(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ ok: false, message: error.message });
    return;
  }

  if (error && typeof error === "object" && "code" in error && (error as { code?: number }).code === 11000) {
    res.status(409).json({ ok: false, message: "That time slot is already booked" });
    return;
  }

  const message = error instanceof Error ? error.message : "Internal server error";
  res.status(500).json({ ok: false, message });
}