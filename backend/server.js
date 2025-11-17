const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const DATA_PATH = path.join(__dirname, "data.json");

/* ===== Leer archivo ===== */
function readData() {
  const raw = fs.readFileSync(DATA_PATH, "utf8");
  return JSON.parse(raw);
}

/* ===== Escribir archivo ===== */
function writeData(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
}

/* ============================================================
   POST /puntaje
   Recibe: { user: string, score: number }
   ============================================================ */
app.post("/puntaje", (req, res) => {
  const { user, score } = req.body;

  // Validaciones
  if (typeof user !== "string" || typeof score !== "number") {
    return res.status(400).json({ error: "Datos inválidos" });
  }

  const data = readData();
  data.push({ user, score });

  // Ordenar de mayor a menor
  data.sort((a, b) => b.score - a.score);

  writeData(data);

  return res.status(201).json({ message: "Puntaje guardado" });
});

/* ============================================================
   GET /puntajes
   Retorna top 20
   ============================================================ */
app.get("/puntajes", (req, res) => {
  const data = readData();
  return res.json(data.slice(0, 20));
});

/* ===== Servidor ===== */
const PORT = 3000;
app.listen(PORT, () => {
  console.log("Servidor corriendo en http://localhost:" + PORT);
});

module.exports = app;