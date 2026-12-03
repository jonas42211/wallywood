import type { Request, Response } from "express";
import { prisma } from "../prisma.js";
import bcrypt from "bcrypt";

export async function getUsers(
  _request: Request,
  response: Response,
): Promise<void> {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      firstname: true,
      lastname: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
  response.json(users);
}


export async function getUserById(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

  const user = await prisma.user.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      firstname: true,
      lastname: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
  if (!user) {
    response.status(404).json({ error: "User not found" });
    return;
  }
  response.json(user);
}


export async function createUser(
  request: Request,
  response: Response,
): Promise<void> {
  const body = request.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    response.status(400).json({ error: "Ugyldige inputdata" });
    return;
  }

  const { firstname, lastname, email, password, role, isActive } = body;

  if (
    typeof firstname !== "string" || !firstname.trim() ||
    typeof lastname !== "string" || !lastname.trim() ||
    typeof email !== "string" || !email.trim() ||
    typeof password !== "string" || password.length < 6 ||
    (role !== "USER" && role !== "ADMIN") ||
    typeof isActive !== "boolean"
  ) {
    response.status(400).json({ error: "Ugyldige inputdata" });
    return;
  }

  const normalizedEmail = email.trim();
  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    response.status(409).json({ error: "Email er allerede i brug" });
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      firstname: firstname.trim(),
      lastname: lastname.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      isActive,
    },
    select: {
      id: true,
      firstname: true,
      lastname: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
  response.status(201).json(user);
}

export async function updateUser(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      response.status(400).json({ error: "Id skal være et positivt heltal" });
      return;
    }

   const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      response.status(404).json({ error: "User not found" });
      return;
    }

    const body = request.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      response.status(400).json({ error: "Ugyldige inputdata" });
      return;
    }

    const { firstname, lastname, email, password, role, isActive } = body;

   if (
   typeof firstname !== "string" || !firstname.trim() ||
   typeof lastname !== "string" || !lastname.trim() ||
   typeof email !== "string" || !email.trim() ||
   (password !== undefined &&
    (typeof password !== "string" || password.length < 6)) ||
   (role !== undefined && role !== "USER" && role !== "ADMIN") ||
   (isActive !== undefined && typeof isActive !== "boolean")
) {
  response.status(400).json({ error: "Ugyldige inputdata" });
  return;
}

const emailinuse = await prisma.user.findFirst({
  where: {
    email: email.trim(),
    id: { not: id },
  },
  select: { id: true },
});

if (emailinuse) {
  response.status(409).json({ error: "Email er allerede i brug" });
  return;
}

const updatedpassword = password ? await bcrypt.hash(password, 10)
: user.password;

const updatedUser = await prisma.user.update({
  where: { id },
  data: {
    firstname: firstname.trim(),
    lastname: lastname.trim(),
    email: email.trim(),
    password: updatedpassword,
    role: role ?? user.role,
    isActive: isActive ?? user.isActive,
  },
  select: {
    id: true,
    firstname: true,
    lastname: true,
    email: true,
    role: true,
    isActive: true,
    createdAt: true,
  },
});

response.json(updatedUser);
  }

export async function deleteUser(
  request: Request,
  response: Response,
): Promise<void> {
  const id = Number(request.params.id);

    if (!Number.isInteger(id) || id <= 0) {
    response.status(400).json({ error: "Id skal være et positivt heltal" });
    return;
  }

    const user = await prisma.user.findUnique({
        where: { id },
        include: {
            _count: {
                select: {
                    cartlines: true,
                    userRatings: true,
                },
            },
        },
    });

    if (!user) {
        response.status(404).json({ error: "User not found" });
        return;
    }


    if (user._count.cartlines > 0 || user._count.userRatings > 0) {
    response.status(409).json({ error: "Kan ikke slette en bruger med tilknyttede cartlines eller userRatings" });
    return;
    }
    await prisma.user.delete({ where: { id } });
    response.status(204).send();
    }