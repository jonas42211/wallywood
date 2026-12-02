import express from "express";
import posterRoutes from "./routes/posterRoutes.js";
import authRoutes from "./routes/authroutes.js";

const app = express();

app.use(express.json());
app.use("/auth", authRoutes);

app.use("/posters", posterRoutes);

app.get("/", (_req, res) => {
  res.json({ message: "Wallywood API kører" });
});

export default app;