/* ============================================================
   TETRIS COMPLETO – LÓGICA DEL JUEGO + INTEGRACIÓN BACKEND
   ============================================================ */

/* ======= CANVAS Y CONTEXTO ======= */
const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const COLS = 10;
const ROWS = 20;
const BLOCK = canvas.width / COLS;

/* ======= TABLERO ======= */
let board = [];
function resetBoard() {
  board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

/* ======= PIEZAS (Tetrominos) ======= */
const TETROMINOS = {
  I: [[1, 1, 1, 1]],
  J: [
    [1, 0, 0],
    [1, 1, 1]
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1]
  ],
  O: [
    [1, 1],
    [1, 1]
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0]
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1]
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1]
  ]
};

const COLORS = {
  I: "cyan",
  J: "blue",
  L: "orange",
  O: "yellow",
  S: "lime",
  Z: "red",
  T: "purple"
};

const PIECES = Object.keys(TETROMINOS);

/* ======= PIEZA ACTUAL ======= */
let currentPiece;
let gameOver = false;
let paused = false;
let dropInterval = 700;
let lastTime = 0;
let score = 0;
let level = 1;

function newPiece() {
  const type = PIECES[Math.floor(Math.random() * PIECES.length)];
  currentPiece = {
    shape: TETROMINOS[type].map(r => [...r]),
    color: COLORS[type],
    x: 3,
    y: 0
  };
  if (collision()) {
    gameOver = true;
    showMessage("GAME OVER");
  }
}

/* ======= ROTACIÓN ======= */
function rotate(matrix) {
  const rotated = matrix[0].map((_, i) => matrix.map(r => r[i]).reverse());
  return rotated;
}

/* ======= DETECCIÓN DE COLISIONES ======= */
function collision(nx = currentPiece.x, ny = currentPiece.y, shape = currentPiece.shape) {
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (
        shape[y][x] &&
        (ny + y >= ROWS || nx + x < 0 || nx + x >= COLS || board[ny + y][nx + x])
      ) {
        return true;
      }
    }
  }
  return false;
}

/* ======= FIJAR PIEZA AL TABLERO ======= */
function merge() {
  currentPiece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) board[currentPiece.y + y][currentPiece.x + x] = currentPiece.color;
    });
  });
}

/* ======= LIMPIEZA DE LÍNEAS ======= */
function clearLines() {
  let lines = 0;
  outer: for (let y = ROWS - 1; y >= 0; y--) {
    if (board[y].every(v => v)) {
      lines++;
      board.splice(y, 1);
      board.unshift(Array(COLS).fill(0));
      y++;
    }
  }
  if (lines > 0) {
    score += lines * 100;
    level = 1 + Math.floor(score / 500);
    dropInterval = Math.max(100, 700 - (level - 1) * 60);
  }
}

/* ======= MOVIMIENTOS ======= */
function moveDown() {
  if (!collision(currentPiece.x, currentPiece.y + 1)) {
    currentPiece.y++;
  } else {
    merge();
    clearLines();
    newPiece();
  }
}

function hardDrop() {
  while (!collision(currentPiece.x, currentPiece.y + 1)) currentPiece.y++;
  moveDown();
}

/* ======= DIBUJAR TABLERO ======= */
function drawCell(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * BLOCK, y * BLOCK, BLOCK - 1, BLOCK - 1);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Board
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (board[y][x]) drawCell(x, y, board[y][x]);
    }
  }

  // Current piece
  currentPiece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) drawCell(currentPiece.x + x, currentPiece.y + y, currentPiece.color);
    });
  });
}

/* ======= LOOP DE JUEGO ======= */
function update(time = 0) {
  if (paused || gameOver) return;

  if (time - lastTime > dropInterval) {
    moveDown();
    lastTime = time;
  }

  draw();
  requestAnimationFrame(update);
}

/* ======= CONTROLES ======= */
document.addEventListener("keydown", e => {
  if (gameOver) return;

  switch (e.key) {
    case "ArrowLeft":
      if (!collision(currentPiece.x - 1)) currentPiece.x--;
      break;
    case "ArrowRight":
      if (!collision(currentPiece.x + 1)) currentPiece.x++;
      break;
    case "ArrowDown":
      if (!collision(currentPiece.x, currentPiece.y + 1)) currentPiece.y++;
      break;
    case "ArrowUp":
      const rotated = rotate(currentPiece.shape);
      if (!collision(currentPiece.x, currentPiece.y, rotated)) currentPiece.shape = rotated;
      break;
    case " ":
      hardDrop();
      break;
    case "p":
    case "P":
      paused = !paused;
      if (!paused) update();
      break;
    case "r":
    case "R":
      startGame();
      break;
  }

  draw();
});

/* ======= MENSAJES ======= */
const msgBox = document.getElementById("messages");
function showMessage(text) {
  msgBox.textContent = text;
}

/* ======= INICIO DEL JUEGO ======= */
function startGame() {
  resetBoard();
  newPiece();
  score = 0;
  level = 1;
  dropInterval = 700;
  gameOver = false;
  paused = false;
  showMessage("");
  update();
}

startGame();

/* ============================================================
   INTEGRACIÓN CON BACKEND (fetch)
   ============================================================ */

const playerInput = document.getElementById("player");
const saveBtn = document.getElementById("saveBtn");
const refreshBtn = document.getElementById("refresh");
const rankingDiv = document.getElementById("ranking");

/* Sanitizar texto para evitar XSS */
function escapeHTML(str) {
  return str.replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

/* ======= GUARDAR PUNTAJE ======= */
saveBtn.addEventListener("click", async () => {
  const user = playerInput.value.trim();

  if (!user) {
    showMessage("Ingresa tu nombre");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/puntaje", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user, score })
    });

    if (res.status === 201) {
      showMessage("Puntaje guardado");
      loadRanking();
    } else {
      showMessage("Error al guardar");
    }
  } catch (err) {
    showMessage("Servidor no disponible");
  }
});

/* ======= OBTENER RANKING ======= */
async function loadRanking() {
  rankingDiv.innerHTML = "Cargando...";

  try {
    const res = await fetch("http://localhost:3000/puntajes");
    const data = await res.json();

    rankingDiv.innerHTML = data
      .map(p => `<p>${escapeHTML(p.user)} — ${p.score}</p>`)
      .join("");
  } catch (err) {
    rankingDiv.innerHTML = "Error al cargar ranking";
  }
}

refreshBtn.addEventListener("click", loadRanking);
loadRanking();