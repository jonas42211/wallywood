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


export async function updatePoster(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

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

  const existingPoster = await prisma.poster.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingPoster) {
    response.status(404).json({ error: "Plakaten blev ikke fundet" });
    return;
  }

  const poster = await prisma.poster.update({
    where: { id },
    data: { name, slug, description, image, width, height, price, stock },
  });

  response.json(poster);
}

export async function deletePoster(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

  const poster = await prisma.poster.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          cartlines: true,
          userRatings: true,
          genrePosterRels: true,
        },
      },
    },
  });

  if (!poster) {
    response.status(404).json({ error: "Plakaten blev ikke fundet" });
    return;
  }

  const { cartlines, userRatings, genrePosterRels } = poster._count;

  if (cartlines > 0 || userRatings > 0 || genrePosterRels > 0) {
    response.status(409).json({
      error: "Plakaten har tilknyttede cartlines, ratings eller genre-links",
    });
    return;
  }

  await prisma.poster.delete({ where: { id } });
  response.status(204).send();
}