import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { Request, Response } from "express";
import { prisma } from "../prisma.js";

export async function login(
  request: Request,
  response: Response,
): Promise<void> {
  const { email, password } = request.body;

  if (typeof email !== "string" || typeof password !== "string") {
    response.status(400).json({ error: "Email og password er påkrævet" });
    return;
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.isActive || !(await bcrypt.compare(password, user.password))) {
    response.status(401).json({ error: "Ugyldig email eller password" });
    return;
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET mangler i miljøet");
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    jwtSecret,
    { expiresIn: "1h" },
  );

  response.json({ token });

}