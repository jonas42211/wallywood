import express from "express";
import posterRoutes from "./routes/posterRoutes.js";

const app = express();

app.use(express.json());

app.use("/posters", posterRoutes);

app.get("/", (_req, res) => {
  res.json({ message: "Wallywood API kører" });
});

export default app;