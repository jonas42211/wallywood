import type { Request, Response } from "express";
import { prisma } from "../prisma.js";

export async function getGenres(
  _request: Request,
  response: Response,
): Promise<void> {
  const genres = await prisma.genre.findMany();
  response.json(genres);
}

export async function getGenreById(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

  const genre = await prisma.genre.findUnique({ where: { id } });

  if (!genre) {
    response.status(404).json({ error: "Genren blev ikke fundet" });
    return;
  }

  response.json(genre);
}



export async function createGenre(
  request: Request,
  response: Response,
): Promise<void> {
  const body = request.body;

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    typeof body.title !== "string" ||
    !body.title.trim() ||
    typeof body.slug !== "string" ||
    !body.slug.trim()
  ) {
    response.status(400).json({ error: "Titel og slug er påkrævet" });
    return;
  }

  const genre = await prisma.genre.create({
    data: {
      title: body.title,
      slug: body.slug,
    },
  });

  response.status(201).json(genre);
}

export async function updateGenre(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);
  const body = request.body;

  if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    response.status(400).json({ error: "Ugyldig forespørgsel" });
    return;
  }

  const genre = await prisma.genre.findUnique({ where: { id } });

  if (!genre) {
    response.status(404).json({ error: "Genren blev ikke fundet" });
    return;
  }

  const updatedGenre = await prisma.genre.update({
    where: { id },
    data: {
      title: body.title || genre.title,
      slug: body.slug || genre.slug,
    },
  });

  response.json(updatedGenre);
}

export async function deleteGenre(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);

    if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

    const genre = await prisma.genre.findUnique({
  where: { id },
  include: {
    _count: {
      select: { genrePosterRels: true },
    },
  },
});

  if (!genre) {
    response.status(404).json({ error: "Genren blev ikke fundet" });
    return;
  }

  if (genre._count.genrePosterRels > 0) {
    response.status(409).json({
      error: "Genren er stadig knyttet til plakater",
    });
    return;
  }

  await prisma.genre.delete({ where: { id } });
  response.status(204).send();
}
