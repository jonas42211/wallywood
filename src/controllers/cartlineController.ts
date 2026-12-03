import type { Request, Response } from "express";
import { prisma } from "../prisma.js";

export async function getCartlines(
  _request: Request,
  response: Response,
): Promise<void> {
  const auth = response.locals.auth;
  const cartlines = await prisma.cartline.findMany({
    where: auth.role === "ADMIN" ? undefined : { userId: auth.userId },
  });

  response.json(cartlines);
}

export async function getCartlineById(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

  const cartline = await prisma.cartline.findUnique({ where: { id } });

  if (
    !cartline ||
    (response.locals.auth.role !== "ADMIN" &&
      response.locals.auth.userId !== cartline.userId)
  ) {
    response.status(404).json({ error: "Cartline blev ikke fundet" });
    return;
  }

  response.json(cartline);
}

export async function createCartline(
  request: Request,
  response: Response,
): Promise<void> {
  const body = request.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    response.status(400).json({ error: "Ugyldige cartline-data" });
    return;
  }

  const { userId, posterId, quantity } = body;

  if (
    !Number.isInteger(userId) || userId <= 0 ||
    !Number.isInteger(posterId) || posterId <= 0 ||
    !Number.isInteger(quantity) || quantity <= 0
  ) {
    response.status(400).json({ error: "Ugyldige cartline-data" });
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

  const cartline = await prisma.cartline.create({
    data: { userId, posterId, quantity },
  });

  response.status(201).json(cartline);
}

export async function updateCartline(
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
    response.status(400).json({ error: "Ugyldige cartline-data" });
    return;
  }

  const { userId, posterId, quantity } = body;

  if (
    !Number.isInteger(userId) || userId <= 0 ||
    !Number.isInteger(posterId) || posterId <= 0 ||
    !Number.isInteger(quantity) || quantity <= 0
  ) {
    response.status(400).json({ error: "Ugyldige cartline-data" });
    return;
  }

  const existingCartline = await prisma.cartline.findUnique({ where: { id } });

  if (!existingCartline) {
    response.status(404).json({ error: "Cartline blev ikke fundet" });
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

  const cartline = await prisma.cartline.update({
    where: { id },
    data: { userId, posterId, quantity },
  });

  response.json(cartline);
}

export async function deleteCartline(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

  const cartline = await prisma.cartline.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!cartline) {
    response.status(404).json({ error: "Cartline blev ikke fundet" });
    return;
  }

  await prisma.cartline.delete({ where: { id } });
  response.status(204).send();
}
