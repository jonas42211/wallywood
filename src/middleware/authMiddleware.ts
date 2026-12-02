import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";

export function authenticateToken(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  const authHeader = request.headers.authorization;
  const secret = process.env.JWT_SECRET;

  if (!authHeader?.startsWith("Bearer ")) {
    response.status(401).json({ error: "Bearer-token mangler" });
    return;
  }

  if (!secret) {
    throw new Error("JWT_SECRET mangler i miljøet");
  }

  try {
    const payload = jwt.verify(authHeader.slice(7), secret);

    if (typeof payload === "string") {
      response.status(401).json({ error: "Ugyldigt token" });
      return;
    }

    response.locals.auth = payload;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      response.status(401).json({ error: "Ugyldigt eller udløbet token" });
      return;
    }

    throw error;
  }
}

export function requireAdmin(
  _request: Request,
  response: Response,
  next: NextFunction,
): void {
  if (response.locals.auth?.role !== "ADMIN") {
    response.status(403).json({ error: "Kun ADMIN har adgang" });
    return;
  }

  next();
}