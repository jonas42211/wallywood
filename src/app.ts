import express from "express";
import posterRoutes from "./routes/posterRoutes.js";
import authRoutes from "./routes/authroutes.js";
import genreRoutes from "./routes/genreRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import cartlineRoutes from "./routes/cartlineRoutes.js";
import userRatingRoutes from "./routes/userRatingRoutes.js";
import genrePosterRelRoutes from "./routes/genrePosterRelRoutes.js";

const app = express();

app.use(express.json());
app.use("/auth", authRoutes);
app.use("/genres", genreRoutes);
app.use("/users", userRoutes);
app.use("/cartlines", cartlineRoutes);
app.use("/user-ratings", userRatingRoutes);
app.use("/genre-poster-rels", genrePosterRelRoutes);

app.use("/posters", posterRoutes);

app.get("/", (_req, res) => {
  res.json({ message: "Wallywood API kører" });
});

export default app;