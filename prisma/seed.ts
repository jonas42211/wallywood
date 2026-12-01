import "dotenv/config";
import fs from "node:fs";
import bcrypt from "bcrypt";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client.js";

type JsonUser = {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role: "ADMIN" | "USER";
  isActive: boolean;
};

type JsonPoster = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  width: number;
  height: number;
  price: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
};

type JsonGenre = {
  id: number;
  title: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
};

type JsonGenrePosterRel = {
  genreId: number;
  posterId: number;
};

type JsonCartline = {
  id: number;
  userId: number;
  posterId: number;
  quantity: number;
  createdAt: string;
};

type JsonUserRating = {
  id: number;
  userId: number;
  posterId: number;
  numStars: number;
  createdAt: string;
};

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function seedUsers() {
  const users = JSON.parse(
    fs.readFileSync("./prisma/data/user.json", "utf-8"),
  ) as JsonUser[];
  

  for (const user of users) {
    const hashedPassword = await bcrypt.hash(user.password, 10);

    await prisma.user.upsert({
      where: { id: user.id },
      update: {
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        password: hashedPassword,
        role: user.role,
        isActive: user.isActive,
      },
      create: {
        id: user.id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        password: hashedPassword,
        role: user.role,
        isActive: user.isActive,
      },
    });
  }
}


async function seedPosters() {
  const posters = JSON.parse(
    fs.readFileSync("./prisma/data/poster.json", "utf-8"),
  ) as JsonPoster[];

  for (const poster of posters) {
    await prisma.poster.upsert({
      where: { id: poster.id },
      update: {
        name: poster.name,
        slug: poster.slug,
        description: poster.description,
        image: poster.image,
        width: poster.width,
        height: poster.height,
        price: poster.price,
        stock: poster.stock,
        createdAt: new Date(poster.createdAt),
        updatedAt: new Date(poster.updatedAt),
      },
      create: {
        id: poster.id,
        name: poster.name,
        slug: poster.slug,
        description: poster.description,
        image: poster.image,
        width: poster.width,
        height: poster.height,
        price: poster.price,
        stock: poster.stock,
        createdAt: new Date(poster.createdAt),
        updatedAt: new Date(poster.updatedAt),
      },
    });
  }
}

async function seedGenres() {
  const genres = JSON.parse(
    fs.readFileSync("./prisma/data/genre.json", "utf-8"),
  ) as JsonGenre[];

  for (const genre of genres) {
    await prisma.genre.upsert({
      where: { id: genre.id },
      update: {
        title: genre.title,
        slug: genre.slug,
        createdAt: new Date(genre.createdAt),
        updatedAt: new Date(genre.updatedAt),
      },
      create: {
        id: genre.id,
        title: genre.title,
        slug: genre.slug,
        createdAt: new Date(genre.createdAt),
        updatedAt: new Date(genre.updatedAt),
      },
    });
  }
}

async function seedGenrePosterRels() {
  const relations = JSON.parse(
    fs.readFileSync("./prisma/data/genrePosterRel.json", "utf-8"),
  ) as JsonGenrePosterRel[];

  for (const relation of relations) {
    await prisma.genrePosterRel.upsert({
      where: {
        genreId_posterId: {
          genreId: relation.genreId,
          posterId: relation.posterId,
        },
      },
      update: {},
      create: {
        genreId: relation.genreId,
        posterId: relation.posterId,
      },
    });
  }
}

async function seedCartlines() {
  const cartlines = JSON.parse(
    fs.readFileSync("./prisma/data/cartlines.json", "utf-8"),
  ) as JsonCartline[];

  for (const cartline of cartlines) {
    await prisma.cartline.upsert({
      where: { id: cartline.id },
      update: {
        userId: cartline.userId,
        posterId: cartline.posterId,
        quantity: cartline.quantity,
        createdAt: new Date(cartline.createdAt),
      },
      create: {
        id: cartline.id,
        userId: cartline.userId,
        posterId: cartline.posterId,
        quantity: cartline.quantity,
        createdAt: new Date(cartline.createdAt),
      },
    });
  }
}

async function seedUserRatings() {
  const userRatings = JSON.parse(
    fs.readFileSync("./prisma/data/userRatings.json", "utf-8"),
  ) as JsonUserRating[];

  for (const userRating of userRatings) {
    await prisma.userRating.upsert({
      where: { id: userRating.id },
      update: {
        userId: userRating.userId,
        posterId: userRating.posterId,
        numStars: userRating.numStars,
        createdAt: new Date(userRating.createdAt),
      },
      create: {
        id: userRating.id,
        userId: userRating.userId,
        posterId: userRating.posterId,
        numStars: userRating.numStars,
        createdAt: new Date(userRating.createdAt),
      },
    });
  }
}

async function main() {
  await seedUsers();
  await seedPosters();
  await seedGenres();
  await seedGenrePosterRels();
  await seedCartlines();
  await seedUserRatings();
  console.log("Users, posters, genres, cart lines, and user ratings seeded");
}



main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });