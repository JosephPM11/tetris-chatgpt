const request = require("supertest");
const fs = require("fs");
const path = require("path");
const app = require("../server");

const DATA_PATH = path.join(__dirname, "..", "data.json");

beforeEach(() => {
  // Reiniciar archivo data.json antes de cada prueba
  fs.writeFileSync(DATA_PATH, "[]");
});

describe("POST /puntaje", () => {
  test("debe retornar 201 con datos válidos", async () => {
    const res = await request(app)
      .post("/puntaje")
      .send({ user: "Jose", score: 120 });

    expect(res.statusCode).toBe(201);
  });

  test("debe retornar 400 con datos inválidos", async () => {
    const res = await request(app)
      .post("/puntaje")
      .send({ user: 123, score: "abc" });

    expect(res.statusCode).toBe(400);
  });
});

describe("GET /puntajes", () => {
  test("debe retornar arreglo", async () => {
    await request(app)
      .post("/puntaje")
      .send({ user: "Ana", score: 200 });

    const res = await request(app).get("/puntajes");

    expect(Array.isArray(res.body)).toBe(true);
  });
});