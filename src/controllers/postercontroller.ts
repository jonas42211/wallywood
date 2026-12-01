import type { Request, Response } from "express";
import { prisma } from "../prisma.js";

export async function getPosters(
  _request: Request,
  response: Response,
): Promise<void> {
  const posters = await prisma.poster.findMany();
  response.json(posters);
}