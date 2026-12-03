import type { Request, Response } from "express";
import { prisma } from "../prisma.js";

export async function getGenrePosterRels(
  _request: Request,
  response: Response,
): Promise<void> {
  const relations = await prisma.genrePosterRel.findMany();
  response.json(relations);
}

export async function getGenrePosterRelByIds(
  request: Request,
  response: Response,
): Promise<void> {
  const genreId = Number(request.params.genreId);
  const posterId = Number(request.params.posterId);

  if (
    !Number.isInteger(genreId) || genreId <= 0 ||
    !Number.isInteger(posterId) || posterId <= 0
  ) {
    response.status(400).json({ error: "Genre- og poster-id skal være positive heltal" });
    return;
  }

  const relation = await prisma.genrePosterRel.findUnique({
    where: { genreId_posterId: { genreId, posterId } },
  });

  if (!relation) {
    response.status(404).json({ error: "Genre-plakat-relationen blev ikke fundet" });
    return;
  }

  response.json(relation);
}

export async function createGenrePosterRel(
  request: Request,
  response: Response,
): Promise<void> {
  const body = request.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    response.status(400).json({ error: "Ugyldige relationsdata" });
    return;
  }

  const { genreId, posterId } = body;

  if (
    !Number.isInteger(genreId) || genreId <= 0 ||
    !Number.isInteger(posterId) || posterId <= 0
  ) {
    response.status(400).json({ error: "Ugyldige relationsdata" });
    return;
  }

  const [genre, poster] = await Promise.all([
    prisma.genre.findUnique({ where: { id: genreId }, select: { id: true } }),
    prisma.poster.findUnique({ where: { id: posterId }, select: { id: true } }),
  ]);

  if (!genre || !poster) {
    response.status(400).json({ error: "Genren eller plakaten findes ikke" });
    return;
  }

  const existingRelation = await prisma.genrePosterRel.findUnique({
    where: { genreId_posterId: { genreId, posterId } },
  });

  if (existingRelation) {
    response.status(409).json({ error: "Relationen findes allerede" });
    return;
  }

  const relation = await prisma.genrePosterRel.create({
    data: { genreId, posterId },
  });

  response.status(201).json(relation);
}

export async function updateGenrePosterRel(
  request: Request,
  response: Response,
): Promise<void> {
  const genreId = Number(request.params.genreId);
  const posterId = Number(request.params.posterId);
  const body = request.body;

  if (
    !Number.isInteger(genreId) || genreId <= 0 ||
    !Number.isInteger(posterId) || posterId <= 0
  ) {
    response.status(400).json({ error: "Genre- og poster-id skal være positive heltal" });
    return;
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    response.status(400).json({ error: "Ugyldige relationsdata" });
    return;
  }

  const { genreId: newGenreId, posterId: newPosterId } = body;

  if (
    !Number.isInteger(newGenreId) || newGenreId <= 0 ||
    !Number.isInteger(newPosterId) || newPosterId <= 0
  ) {
    response.status(400).json({ error: "Ugyldige relationsdata" });
    return;
  }

  const currentRelation = await prisma.genrePosterRel.findUnique({
    where: { genreId_posterId: { genreId, posterId } },
  });

  if (!currentRelation) {
    response.status(404).json({ error: "Genre-plakat-relationen blev ikke fundet" });
    return;
  }

  const [genre, poster] = await Promise.all([
    prisma.genre.findUnique({ where: { id: newGenreId }, select: { id: true } }),
    prisma.poster.findUnique({ where: { id: newPosterId }, select: { id: true } }),
  ]);

  if (!genre || !poster) {
    response.status(400).json({ error: "Genren eller plakaten findes ikke" });
    return;
  }

  const targetRelation = await prisma.genrePosterRel.findUnique({
    where: {
      genreId_posterId: { genreId: newGenreId, posterId: newPosterId },
    },
  });

  if (targetRelation && (newGenreId !== genreId || newPosterId !== posterId)) {
    response.status(409).json({ error: "Den nye relation findes allerede" });
    return;
  }

  const relation = await prisma.genrePosterRel.update({
    where: { genreId_posterId: { genreId, posterId } },
    data: { genreId: newGenreId, posterId: newPosterId },
  });

  response.json(relation);
}

export async function deleteGenrePosterRel(
  request: Request,
  response: Response,
): Promise<void> {
  const genreId = Number(request.params.genreId);
  const posterId = Number(request.params.posterId);

  if (
    !Number.isInteger(genreId) || genreId <= 0 ||
    !Number.isInteger(posterId) || posterId <= 0
  ) {
    response.status(400).json({ error: "Genre- og poster-id skal være positive heltal" });
    return;
  }

  const relation = await prisma.genrePosterRel.findUnique({
    where: { genreId_posterId: { genreId, posterId } },
    select: { genreId: true },
  });

  if (!relation) {
    response.status(404).json({ error: "Genre-plakat-relationen blev ikke fundet" });
    return;
  }

  await prisma.genrePosterRel.delete({
    where: { genreId_posterId: { genreId, posterId } },
  });
  response.status(204).send();
}
