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

export async function createPoster(
  request: Request,
  response: Response,
): Promise<void> {
  const body = request.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    response.status(400).json({ error: "Ugyldige plakatdata" });
    return;
  }

  const { name, slug, description, image, width, height, price, stock } = body;

  if (
    typeof name !== "string" || !name.trim() ||
    typeof slug !== "string" || !slug.trim() ||
    typeof description !== "string" ||
    typeof image !== "string" ||
    !Number.isInteger(width) || width <= 0 ||
    !Number.isInteger(height) || height <= 0 ||
    typeof price !== "number" || !Number.isFinite(price) || price < 0 ||
    !Number.isInteger(stock) || stock < 0
  ) {
    response.status(400).json({ error: "Ugyldige plakatdata" });
    return;
  }

  const poster = await prisma.poster.create({
    data: { name, slug, description, image, width, height, price, stock },
  });

  response.status(201).json(poster);
}