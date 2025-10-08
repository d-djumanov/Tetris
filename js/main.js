// Simple Tetris in vanilla JS + Canvas
(function () {
  const COLS = 12;
  const ROWS = 24;
  const BLOCK = 30; // px

  const COLORS = {
    I: "#70d6ff",
    J: "#5aa9e6",
    L: "#ff9770",
    O: "#ffd166",
    S: "#95d5b2",
    T: "#c77dff",
    Z: "#ef476f",
    X: "#222831", // board cell
  };

  const SHAPES = {
    I: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    J: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    L: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    O: [
      [1, 1],
      [1, 1],
    ],
    S: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    T: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    Z: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
  };

  const PIECES = Object.keys(SHAPES);

  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  canvas.width = COLS * BLOCK;
  canvas.height = ROWS * BLOCK;

  const nextCanvas = document.getElementById("next");
  const nctx = nextCanvas.getContext("2d");

  const scoreEl = document.getElementById("score");
  const linesEl = document.getElementById("lines");
  const levelEl = document.getElementById("level");

  function createMatrix(w, h) {
    return Array.from({ length: h }, () => Array(w).fill(0));
  }

  function cloneMatrix(m) {
    return m.map((r) => r.slice());
  }

  function rotate(m) {
    const N = m.length;
    const res = createMatrix(N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        res[x][N - 1 - y] = m[y][x];
      }
    }
    return res;
  }

  function drawCell(g, x, y, color) {
    g.fillStyle = color;
    g.fillRect(x, y, BLOCK, BLOCK);
    g.strokeStyle = "#11161f";
    g.lineWidth = 2;
    g.strokeRect(x + 1, y + 1, BLOCK - 2, BLOCK - 2);
  }

  function randomPiece() {
    const type = bag.next();
    const shape = SHAPES[type];
    const size = shape.length;
    const piece = {
      type,
      color: COLORS[type],
      matrix: shape.map((row) => row.slice()),
      x: ((COLS / 2) | 0) - ((size / 2) | 0),
      y: -1, // start slightly above
    };
    return piece;
  }

  function collides(board, p) {
    const m = p.matrix;
    for (let y = 0; y < m.length; y++) {
      for (let x = 0; x < m[y].length; x++) {
        if (!m[y][x]) continue;
        const bx = p.x + x;
        const by = p.y + y;
        if (bx < 0 || bx >= COLS || by >= ROWS) return true;
        if (by >= 0 && board[by][bx]) return true;
      }
    }
    return false;
  }

  function merge(board, p) {
    const m = p.matrix;
    for (let y = 0; y < m.length; y++) {
      for (let x = 0; x < m[y].length; x++) {
        if (m[y][x]) {
          const by = p.y + y;
          const bx = p.x + x;
          if (by >= 0) board[by][bx] = p.color;
        }
      }
    }
  }

  function clearLines(board) {
    let lines = 0;
    outer: for (let y = ROWS - 1; y >= 0; ) {
      for (let x = 0; x < COLS; x++) {
        if (!board[y][x]) { y--; continue outer; }
      }
      const row = board.splice(y, 1)[0].fill(0);
      board.unshift(row);
      lines++;
    }
    return lines;
  }

  function Bag() {
    let queue = [];
    function refill() {
      queue = PIECES.slice();
      for (let i = queue.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
    }
    refill();
    return {
      next() {
        if (!queue.length) refill();
        return queue.pop();
      },
      peekAll() {
        return queue.slice().reverse();
      },
    };
  }

  const bag = Bag();

  const state = {
    board: createMatrix(COLS, ROWS),
    piece: null,
    next: null,
    dropCounter: 0,
    lastTime: 0,
    dropInterval: 800,
    running: true,
    score: 0,
    lines: 0,
    level: 1,
  };

  function reset() {
    state.board = createMatrix(COLS, ROWS);
    state.piece = randomPiece();
    state.next = randomPiece();
    state.dropCounter = 0;
    state.lastTime = 0;
    state.dropInterval = 800;
    state.running = true;
    state.score = 0;
    state.lines = 0;
    state.level = 1;
    updatePanels();
  }

  function spawn() {
    state.piece = state.next;
    state.next = randomPiece();
    if (collides(state.board, state.piece)) {
      state.running = false;
    }
  }

  function softDrop() {
    if (!state.running) return;
    state.piece.y++;
    if (collides(state.board, state.piece)) {
      state.piece.y--;
      merge(state.board, state.piece);
      const cleared = clearLines(state.board);
      if (cleared) {
        // simple scoring
        const points = [0, 100, 300, 500, 800][cleared] || 1200;
        state.score += points * state.level;
        state.lines += cleared;
        if (state.lines >= state.level * 10) {
          state.level++;
          state.dropInterval = Math.max(120, state.dropInterval - 80);
        }
        updatePanels();
      }
      spawn();
    }
    state.dropCounter = 0;
  }

  function hardDrop() {
    if (!state.running) return;
    while (true) {
      state.piece.y++;
      if (collides(state.board, state.piece)) {
        state.piece.y--;
        merge(state.board, state.piece);
        const cleared = clearLines(state.board);
        if (cleared) {
          const points = [0, 100, 300, 500, 800][cleared] || 1200;
          state.score += points * state.level;
          state.lines += cleared;
          if (state.lines >= state.level * 10) {
            state.level++;
            state.dropInterval = Math.max(120, state.dropInterval - 80);
          }
        }
        updatePanels();
        spawn();
        break;
      }
    }
    state.dropCounter = 0;
  }

  function tryMove(dx) {
    if (!state.running) return;
    state.piece.x += dx;
    if (collides(state.board, state.piece)) state.piece.x -= dx;
  }

  function tryRotate() {
    if (!state.running) return;
    const p = state.piece;
    const prev = cloneMatrix(p.matrix);
    p.matrix = rotate(p.matrix);

    // basic wall-kick: try offsets
    const offsets = [0, -1, 1, -2, 2];
    let kicked = false;
    for (const off of offsets) {
      p.x += off;
      if (!collides(state.board, p)) { kicked = true; break; }
      p.x -= off;
    }
    if (!kicked) p.matrix = prev;
  }

  function updatePanels() {
    scoreEl.textContent = state.score;
    linesEl.textContent = state.lines;
    levelEl.textContent = state.level;
  }

  function drawBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // grid background
    ctx.fillStyle = "#1b1f2a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#2a2f3a";
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * BLOCK + 0.5, 0);
      ctx.lineTo(x * BLOCK + 0.5, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * BLOCK + 0.5);
      ctx.lineTo(canvas.width, y * BLOCK + 0.5);
      ctx.stroke();
    }

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const cell = state.board[y][x];
        if (cell) drawCell(ctx, x * BLOCK, y * BLOCK, cell);
      }
    }
  }

  function drawPiece() {
    const p = state.piece;
    if (!p) return;
    for (let y = 0; y < p.matrix.length; y++) {
      for (let x = 0; x < p.matrix[y].length; x++) {
        if (p.matrix[y][x]) {
          const px = (p.x + x) * BLOCK;
          const py = (p.y + y) * BLOCK;
          if (py >= 0) drawCell(ctx, px, py, p.color);
        }
      }
    }
  }

  function drawNext() {
    nctx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    const m = state.next.matrix;
    const size = m.length * BLOCK;
    const ox = ((nextCanvas.width - size) / 2) | 0;
    const oy = ((nextCanvas.height - size) / 2) | 0;
    for (let y = 0; y < m.length; y++) {
      for (let x = 0; x < m[y].length; x++) {
        if (m[y][x]) {
          drawCell(nctx, ox + x * BLOCK, oy + y * BLOCK, state.next.color);
        }
      }
    }
  }

  function update(time = 0) {
    const delta = time - state.lastTime;
    state.lastTime = time;
    if (state.running) {
      state.dropCounter += delta;
      if (state.dropCounter > state.dropInterval) softDrop();
    }
    drawBoard();
    drawPiece();
    drawNext();
    if (!state.running) {
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 28px system-ui";
      ctx.textAlign = "center";
      ctx.fillText("Game Over - Press R", canvas.width / 2, canvas.height / 2);
    }
    requestAnimationFrame(update);
  }

  function onKey(e) {
    switch (e.code) {
      case "ArrowLeft":
        e.preventDefault();
        tryMove(-1);
        break;
      case "ArrowRight":
        e.preventDefault();
        tryMove(1);
        break;
      case "ArrowDown":
        e.preventDefault();
        softDrop();
        break;
      case "ArrowUp":
        e.preventDefault();
        tryRotate();
        break;
      case "Space":
        e.preventDefault();
        hardDrop();
        break;
      case "KeyP":
        state.running = !state.running;
        break;
      case "KeyR":
        reset();
        break;
    }
  }

  window.addEventListener("keydown", onKey);

  // boot
  reset();
  requestAnimationFrame(update);
})();

