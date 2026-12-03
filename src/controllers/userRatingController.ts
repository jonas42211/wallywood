import type { Request, Response } from "express";
import { prisma } from "../prisma.js";

export async function getUserRatings(
  _request: Request,
  response: Response,
): Promise<void> {
  const auth = response.locals.auth;
  const userRatings = await prisma.userRating.findMany({
    where: auth.role === "ADMIN" ? undefined : { userId: auth.userId },
  });

  response.json(userRatings);
}

export async function getUserRatingById(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

  const userRating = await prisma.userRating.findUnique({ where: { id } });

  if (
    !userRating ||
    (response.locals.auth.role !== "ADMIN" &&
      response.locals.auth.userId !== userRating.userId)
  ) {
    response.status(404).json({ error: "Bedømmelsen blev ikke fundet" });
    return;
  }

  response.json(userRating);
}

export async function createUserRating(
  request: Request,
  response: Response,
): Promise<void> {
  const body = request.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    response.status(400).json({ error: "Ugyldige bedømmelsesdata" });
    return;
  }

  const { userId, posterId, numStars } = body;

  if (
    !Number.isInteger(userId) || userId <= 0 ||
    !Number.isInteger(posterId) || posterId <= 0 ||
    !Number.isInteger(numStars) || numStars < 1 || numStars > 5
  ) {
    response.status(400).json({ error: "Ugyldige bedømmelsesdata" });
    return;
  }

  const [user, poster] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { id: true } }),
    prisma.poster.findUnique({ where: { id: posterId }, select: { id: true } }),
  ]);

  if (!user || !poster) {
    response.status(400).json({ error: "Brugeren eller plakaten findes ikke" });
    return;
  }

  const userRating = await prisma.userRating.create({
    data: { userId, posterId, numStars },
  });

  response.status(201).json(userRating);
}

export async function updateUserRating(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);
  const body = request.body;

  if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    response.status(400).json({ error: "Ugyldige bedømmelsesdata" });
    return;
  }

  const { userId, posterId, numStars } = body;

  if (
    !Number.isInteger(userId) || userId <= 0 ||
    !Number.isInteger(posterId) || posterId <= 0 ||
    !Number.isInteger(numStars) || numStars < 1 || numStars > 5
  ) {
    response.status(400).json({ error: "Ugyldige bedømmelsesdata" });
    return;
  }

  const existingRating = await prisma.userRating.findUnique({ where: { id } });

  if (!existingRating) {
    response.status(404).json({ error: "Bedømmelsen blev ikke fundet" });
    return;
  }

  const [user, poster] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { id: true } }),
    prisma.poster.findUnique({ where: { id: posterId }, select: { id: true } }),
  ]);

  if (!user || !poster) {
    response.status(400).json({ error: "Brugeren eller plakaten findes ikke" });
    return;
  }

  const userRating = await prisma.userRating.update({
    where: { id },
    data: { userId, posterId, numStars },
  });

  response.json(userRating);
}

export async function deleteUserRating(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

  const userRating = await prisma.userRating.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!userRating) {
    response.status(404).json({ error: "Bedømmelsen blev ikke fundet" });
    return;
  }

  await prisma.userRating.delete({ where: { id } });
  response.status(204).send();
}
