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
let soundEnabled = true;
let audioContext = null;
let cellFeedback = null;
let feedbackTimer = null;
let ambientTimer = null;
let ambientGain = null;
let ambientNodes = [];

const boardEl = document.getElementById("board");
const numberPad = document.getElementById("numberPad");
const timerEl = document.getElementById("timer");
const mistakesEl = document.getElementById("mistakes");
const notesButton = document.getElementById("notesButton");
const soundButton = document.getElementById("soundButton");

const soundPatterns = {
  select: [540],
  note: [620, 780],
  correct: [660, 880],
  wrong: [220, 165],
  erase: [390],
  undo: [460, 350],
  hint: [660, 880, 1100],
  pause: [440, 330],
  win: [523, 659, 784, 1047]
};

function ensureAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioContext) audioContext = new AudioContextClass();
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(error => {
      console.warn("无法开启游戏音频：", error);
    });
  }
  return audioContext;
}

function playAmbientNote() {
  if (!soundEnabled || !audioContext) return;
  const notes = [261.63, 329.63, 392, 493.88, 392, 329.63];
  const noteIndex = Math.floor(elapsed / 3) % notes.length;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const startAt = audioContext.currentTime;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(notes[noteIndex], startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(0.075, startAt + 0.18);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.8);
  oscillator.connect(gain);
  gain.connect(ambientGain || audioContext.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + 2.85);
}

function startAmbient() {
  if (!soundEnabled) return;
  const context = ensureAudio();
  if (!context || ambientTimer) return;

  ambientGain = context.createGain();
  ambientGain.gain.setValueAtTime(0.0001, context.currentTime);
  ambientGain.gain.exponentialRampToValueAtTime(0.085, context.currentTime + 1.2);
  ambientGain.connect(context.destination);

  [130.81, 196, 261.63].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = index === 0 ? "triangle" : "sine";
    oscillator.frequency.value = frequency;
    oscillator.detune.value = index * 3 - 3;
    gain.gain.value = index === 0 ? 0.055 : 0.025;
    oscillator.connect(gain);
    gain.connect(ambientGain);
    oscillator.start();
    ambientNodes.push({ oscillator, gain });
  });

  playAmbientNote();
  ambientTimer = window.setInterval(playAmbientNote, 3000);
}

function stopAmbient() {
  if (ambientTimer) {
    clearInterval(ambientTimer);
    ambientTimer = null;
  }
  if (ambientGain && audioContext) {
    const now = audioContext.currentTime;
    ambientGain.gain.cancelScheduledValues(now);
    ambientGain.gain.setValueAtTime(Math.max(ambientGain.gain.value, 0.0001), now);
    ambientGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
  }
  ambientNodes.forEach(({ oscillator }) => {
    try { oscillator.stop(audioContext ? audioContext.currentTime + 0.25 : undefined); } catch (_) {}
  });
  ambientNodes = [];
  ambientGain = null;
}

function playSound(type) {
  if (!soundEnabled) return;
  const context = ensureAudio();
  if (!context) return;
  startAmbient();

  const play = () => {
    soundPatterns[type].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const startAt = context.currentTime + index * 0.075;
      oscillator.type = type === "wrong" ? "triangle" : "sine";
      oscillator.frequency.setValueAtTime(frequency, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      const volume = type === "win" ? 0.18 : type === "wrong" ? 0.14 : 0.11;
      gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.16);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + 0.17);
    });
  };

  if (audioContext.state === "suspended") {
    audioContext.resume().then(play).catch(error => {
      console.warn("无法播放游戏音效：", error);
    });
  } else {
    play();
  }
}

function vibrate(pattern) {
  if ("vibrate" in navigator) navigator.vibrate(pattern);
}

function showCellFeedback(row, col, type) {
  cellFeedback = { row, col, type };
  clearTimeout(feedbackTimer);
  feedbackTimer = window.setTimeout(() => {
    cellFeedback = null;
    renderBoard();
  }, 500);
}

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
  clearTimeout(feedbackTimer);
  cellFeedback = null;
  createPuzzle();
  board = cloneGrid(puzzle);
  givens = puzzle.map(row => row.map(value => value !== 0));
  notes = Array.from({ length: 9 }, () =>
    Array.from({ length: 9 }, () => new Set())
  );
  selected = null;
  mistakes = 0;
  elapsed = 0;
  timerEl.textContent = "00:00";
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
      if (cellFeedback && cellFeedback.row === row && cellFeedback.col === col) {
        cell.classList.add(`feedback-${cellFeedback.type}`);
      }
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
  updateProgress();
}

function selectCell(row, col) {
  if (paused) return;
  selected = { row, col };
  renderBoard();
  playSound("select");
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
    showCellFeedback(row, col, "note");
    playSound("note");
  } else {
    board[row][col] = num;
    notes[row][col].clear();
    if (num !== solution[row][col]) {
      mistakes++;
      updateMistakes();
      showCellFeedback(row, col, "error");
      playSound("wrong");
      vibrate([25, 35, 25]);
      if (mistakes >= 3) {
        renderBoard();
        renderNumberPad();
        window.setTimeout(() => endGame(false), 300);
        return;
      }
    } else {
      showCellFeedback(row, col, "correct");
      playSound("correct");
      vibrate(16);
      if (isComplete()) window.setTimeout(() => endGame(true), 180);
    }
  }
  renderBoard();
  renderNumberPad();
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
  playSound("erase");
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
  playSound("undo");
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
  showCellFeedback(row, col, "hint");
  document.getElementById("hintButton").classList.toggle("used", hintsLeft === 0);
  renderBoard();
  renderNumberPad();
  playSound("hint");
  vibrate(20);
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

function updateProgress() {
  let filled = 0;
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === solution[row][col]) filled++;
    }
  }
  document.getElementById("progressText").textContent = `${filled}/81`;
  document.querySelector(".progress-track").setAttribute("aria-valuenow", filled);
  document.getElementById("progressFill").style.width = `${(filled / 81) * 100}%`;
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
  if (won) {
    playSound("win");
    vibrate([25, 40, 25, 40, 80]);
  }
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
  playSound("note");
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
soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundButton.textContent = soundEnabled ? "♫" : "♪";
  soundButton.setAttribute("aria-label", soundEnabled ? "关闭音效" : "开启音效");
  soundButton.title = soundEnabled ? "关闭音效" : "开启音效";
  if (soundEnabled) {
    playSound("select");
  } else {
    stopAmbient();
  }
});

document.addEventListener("pointerdown", () => {
  if (soundEnabled) startAmbient();
}, { once: true });

document.getElementById("pauseButton").addEventListener("click", () => {
  if (paused) return;
  paused = true;
  document.getElementById("pauseOverlay").classList.remove("hidden");
  playSound("pause");
});
document.getElementById("resumeButton").addEventListener("click", () => {
  paused = false;
  document.getElementById("pauseOverlay").classList.add("hidden");
  playSound("select");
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
    playSound("select");
  }
});

initGame();
