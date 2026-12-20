const difficulties = {
  easy: { label: "轻松", clues: 42 },
  medium: { label: "标准", clues: 36 },
  hard: { label: "挑战", clues: 30 }
};

const presetPuzzles = [
  "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
  "000260701680070090190004500820100040004602900050003028009300074040050036703018000",
  "300000000005009000200504000020000700160000058704310600000000000000890100030705400",
  "000000907000420180000705026100904000050000040000507009920108000034059000507000000"
];

let difficulty = "medium";
let solution = [];
let puzzle = [];
let board = [];
let givens = [];
let notes = [];
let selected = null;
let notesMode = false;
let mistakes = 0;
let elapsed = 0;
let timerId = null;
let history = [];
let hintsLeft = 3;
let paused = false;

const boardEl = document.getElementById("board");
const numberPad = document.getElementById("numberPad");
const timerEl = document.getElementById("timer");
const mistakesEl = document.getElementById("mistakes");
const notesButton = document.getElementById("notesButton");

function cloneGrid(grid) {
  return grid.map(row => [...row]);
}

function indexToCell(index) {
  return [Math.floor(index / 9), index % 9];
}

function validPlacement(grid, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (grid[row][i] === num || grid[i][col] === num) return false;
  }
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (grid[r][c] === num) return false;
    }
  }
  return true;
}

function solve(grid) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        const nums = [1,2,3,4,5,6,7,8,9].sort(() => Math.random() - 0.5);
        for (const num of nums) {
          if (validPlacement(grid, row, col, num)) {
            grid[row][col] = num;
            if (solve(grid)) return true;
            grid[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function countSolutions(grid, limit = 2) {
  let count = 0;
  function search() {
    if (count >= limit) return;
    let row = -1;
    let col = -1;
    let candidates = null;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] !== 0) continue;
        const available = [];
        for (let num = 1; num <= 9; num++) {
          if (validPlacement(grid, r, c, num)) available.push(num);
        }
        if (!candidates || available.length < candidates.length) {
          candidates = available;
          row = r;
          col = c;
        }
        if (available.length === 0) return;
      }
    }
    if (row === -1) {
      count++;
      return;
    }
    for (const num of candidates) {
      grid[row][col] = num;
      search();
      grid[row][col] = 0;
      if (count >= limit) return;
    }
  }
  search();
  return count;
}

function createPuzzle() {
  const full = Array.from({ length: 9 }, () => Array(9).fill(0));
  solve(full);
  solution = cloneGrid(full);
  const removeCount = 81 - difficulties[difficulty].clues;
  const positions = Array.from({ length: 81 }, (_, i) => i).sort(() => Math.random() - 0.5);
  puzzle = cloneGrid(full);
  let removed = 0;
  for (let i = 0; i < removeCount; i++) {
    const [r, c] = indexToCell(positions[i]);
    const saved = puzzle[r][c];
    puzzle[r][c] = 0;
    if (countSolutions(cloneGrid(puzzle), 2) === 1) {
      removed++;
    } else {
      puzzle[r][c] = saved;
    }
  }
}

function initGame() {
  createPuzzle();
  board = cloneGrid(puzzle);
  givens = puzzle.map(row => row.map(value => value !== 0));
  notes = Array.from({ length: 9 }, () =>
    Array.from({ length: 9 }, () => new Set())
  );
  selected = null;
  mistakes = 0;
  elapsed = 0;
  hintsLeft = 3;
  history = [];
  notesMode = false;
  paused = false;
  document.getElementById("gameOverOverlay").classList.add("hidden");
  document.getElementById("pauseOverlay").classList.add("hidden");
  notesButton.classList.remove("active");
  document.getElementById("difficultyLabel").textContent = difficulties[difficulty].label;
  updateMistakes();
  renderBoard();
  renderNumberPad();
  startTimer();
}

function renderBoard() {
  boardEl.innerHTML = "";
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const cell = document.createElement("button");
      cell.className = "cell";
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.setAttribute("role", "gridcell");
      cell.setAttribute("aria-label", `第${row + 1}行，第${col + 1}列`);

      if (givens[row][col]) cell.classList.add("given");
      if (selected) {
        if (selected.row === row && selected.col === col) cell.classList.add("selected");
        else if (selected.row === row || selected.col === col ||
          (Math.floor(selected.row / 3) === Math.floor(row / 3) &&
           Math.floor(selected.col / 3) === Math.floor(col / 3))) {
          cell.classList.add("peer");
        }
        if (board[selected.row][selected.col] && board[row][col] === board[selected.row][selected.col]) {
          cell.classList.add("same");
        }
      }

      if (board[row][col]) {
        cell.textContent = board[row][col];
      } else if (notes[row][col].size) {
        const noteGrid = document.createElement("div");
        noteGrid.className = "notes";
        for (let n = 1; n <= 9; n++) {
          const span = document.createElement("span");
          span.textContent = notes[row][col].has(n) ? n : "";
          noteGrid.appendChild(span);
        }
        cell.appendChild(noteGrid);
      }

      cell.addEventListener("click", () => selectCell(row, col));
      boardEl.appendChild(cell);
    }
  }
}

function selectCell(row, col) {
  if (paused) return;
  selected = { row, col };
  renderBoard();
}

function pushHistory() {
  history.push({
    board: cloneGrid(board),
    notes: notes.map(row => row.map(set => new Set(set))),
    mistakes
  });
  if (history.length > 100) history.shift();
}

function enterNumber(num) {
  if (!selected || paused) return;
  const { row, col } = selected;
  if (givens[row][col]) return;

  pushHistory();
  if (notesMode) {
    if (board[row][col]) board[row][col] = 0;
    if (notes[row][col].has(num)) notes[row][col].delete(num);
    else notes[row][col].add(num);
  } else {
    board[row][col] = num;
    notes[row][col].clear();
    if (num !== solution[row][col]) {
      mistakes++;
      updateMistakes();
      markError(row, col);
      if (mistakes >= 3) {
        window.setTimeout(() => endGame(false), 300);
        return;
      }
    } else if (isComplete()) {
      window.setTimeout(() => endGame(true), 180);
    }
  }
  renderBoard();
  renderNumberPad();
}

function markError(row, col) {
  renderBoard();
  const cell = boardEl.querySelector(`[data-row="${row}"][data-col="${col}"]`);
  if (cell) cell.classList.add("error");
}

function erase() {
  if (!selected || paused) return;
  const { row, col } = selected;
  if (givens[row][col]) return;
  pushHistory();
  board[row][col] = 0;
  notes[row][col].clear();
  renderBoard();
  renderNumberPad();
}

function undo() {
  if (!history.length) return;
  const state = history.pop();
  board = cloneGrid(state.board);
  notes = state.notes;
  mistakes = state.mistakes;
  updateMistakes();
  renderBoard();
  renderNumberPad();
}

function useHint() {
  if (!hintsLeft || paused) return;
  let target = selected;
  if (!target || givens[target.row][target.col]) {
    outer:
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (!givens[r][c] && board[r][c] !== solution[r][c]) {
          target = { row: r, col: c };
          break outer;
        }
      }
    }
  }
  if (!target) return;
  const { row, col } = target;
  if (givens[row][col]) return;
  pushHistory();
  board[row][col] = solution[row][col];
  notes[row][col].clear();
  selected = { row, col };
  hintsLeft--;
  document.getElementById("hintButton").classList.toggle("used", hintsLeft === 0);
  renderBoard();
  renderNumberPad();
  if (isComplete()) window.setTimeout(() => endGame(true), 180);
}

function isComplete() {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] !== solution[r][c]) return false;
    }
  }
  return true;
}

function renderNumberPad() {
  numberPad.innerHTML = "";
  for (let num = 1; num <= 9; num++) {
    const button = document.createElement("button");
    button.className = "number-button";
    button.textContent = num;
    let count = 0;
    board.forEach(row => row.forEach(value => { if (value === num) count++; }));
    if (count >= 9) button.classList.add("complete");
    button.addEventListener("click", () => enterNumber(num));
    numberPad.appendChild(button);
  }
}

function updateMistakes() {
  mistakesEl.textContent = `${mistakes}/3`;
}

function startTimer() {
  if (timerId) clearInterval(timerId);
  timerId = setInterval(() => {
    if (!paused) {
      elapsed++;
      const minutes = String(Math.floor(elapsed / 60)).padStart(2, "0");
      const seconds = String(elapsed % 60).padStart(2, "0");
      timerEl.textContent = `${minutes}:${seconds}`;
    }
  }, 1000);
}

function endGame(won) {
  clearInterval(timerId);
  document.getElementById("gameOverIcon").textContent = won ? "✦" : "×";
  document.getElementById("gameOverTitle").textContent = won ? "挑战成功" : "再试一次";
  document.getElementById("gameOverText").textContent = won
    ? `用时 ${timerEl.textContent}，星穹已为你点亮。`
    : "失误次数已达上限，请从头再战。";
  document.getElementById("gameOverOverlay").classList.remove("hidden");
}

document.getElementById("undoButton").addEventListener("click", undo);
document.getElementById("eraseButton").addEventListener("click", erase);
notesButton.addEventListener("click", () => {
  notesMode = !notesMode;
  notesButton.classList.toggle("active", notesMode);
});
document.getElementById("hintButton").addEventListener("click", useHint);
document.getElementById("newGameButton").addEventListener("click", initGame);
document.getElementById("playAgainButton").addEventListener("click", initGame);
document.getElementById("difficultyButton").addEventListener("click", () => {
  const order = ["easy", "medium", "hard"];
  difficulty = order[(order.indexOf(difficulty) + 1) % order.length];
  initGame();
});
document.getElementById("themeButton").addEventListener("click", () => {
  document.body.classList.toggle("light");
});

document.getElementById("pauseButton").addEventListener("click", () => {
  paused = true;
  document.getElementById("pauseOverlay").classList.remove("hidden");
});
document.getElementById("resumeButton").addEventListener("click", () => {
  paused = false;
  document.getElementById("pauseOverlay").classList.add("hidden");
});

document.addEventListener("keydown", event => {
  if (/^[1-9]$/.test(event.key)) enterNumber(Number(event.key));
  if (event.key === "Backspace" || event.key === "Delete") erase();
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") undo();
  if (!selected) return;
  const moves = {
    ArrowUp: [-1, 0], ArrowDown: [1, 0],
    ArrowLeft: [0, -1], ArrowRight: [0, 1]
  };
  if (moves[event.key]) {
    event.preventDefault();
    const [dr, dc] = moves[event.key];
    selected.row = (selected.row + dr + 9) % 9;
    selected.col = (selected.col + dc + 9) % 9;
    renderBoard();
  }
});

initGame();
