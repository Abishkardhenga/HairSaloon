import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "./errorMiddleware";

export interface AuthenticatedRequest extends Request {
  admin?: {
    adminId: string;
    email: string;
  };
}

export function protect(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const authorizationHeader = req.headers.authorization;
  const token = authorizationHeader?.startsWith("Bearer ") ? authorizationHeader.slice(7) : undefined;

  if (!token) {
    next(new AppError(401, "Unauthorized"));
    return;
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    next(new AppError(500, "JWT_SECRET is not set"));
    return;
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    if (!decoded || typeof decoded !== "object" || !("adminId" in decoded)) {
      throw new Error("Invalid token payload");
    }

    req.admin = {
      adminId: String(decoded.adminId),
      email: String((decoded as { email?: string }).email ?? ""),
    };
    next();
  } catch {
    next(new AppError(401, "Invalid token"));
  }
}