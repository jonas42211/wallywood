import app from "./app.js";

const port = 3000;

app.listen(port, () => {
  console.log(`Server kører på http://localhost:${port}`);
});