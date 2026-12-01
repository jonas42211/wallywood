import type { Request, Response } from "express";
import { prisma } from "../prisma.js";

export async function getPosters(
  _request: Request,
  response: Response,
): Promise<void> {
  const posters = await prisma.poster.findMany();
  response.json(posters);
};


export async function getPosterById(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

  const poster = await prisma.poster.findUnique({ where: { id } });

  if (!poster) {
    response.status(404).json({ error: "Plakaten blev ikke fundet" });
    return;
  }

  response.json(poster);
}