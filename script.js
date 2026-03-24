/**
 * 五子棋 (Gomoku) — Pure JS Game Logic
 */
(() => {
  'use strict';

  const SIZE = 15; // 15×15 board
  const WIN_COUNT = 5;

  // Star-point positions (for visual dots)
  const STAR_POINTS = [
    [3, 3], [3, 7], [3, 11],
    [7, 3], [7, 7], [7, 11],
    [11, 3], [11, 7], [11, 11]
  ];

  let board = [];       // 2D array: 0=empty, 1=black, 2=white
  let currentPlayer = 1; // 1=black, 2=white
  let gameOver = false;
  let moveCount = 0;
  let lastMove = null;

  // DOM refs
  const boardEl = document.getElementById('board');
  const statusText = document.getElementById('status-text');
  const statusIndicator = document.getElementById('status-indicator');
  const statusBar = document.querySelector('.status-bar');
  const restartBtn = document.getElementById('restart-btn');
  const modalOverlay = document.getElementById('modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalBtn = document.getElementById('modal-btn');

  // ---------- Init ----------
  function init() {
    board = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
    currentPlayer = 1;
    gameOver = false;
    moveCount = 0;
    lastMove = null;
    hideModal();
    buildBoard();
    updateStatus();
  }

  // ---------- Board rendering ----------
  function buildBoard() {
    boardEl.innerHTML = '';

    // Compute cell size based on viewport
    const cellSize = getCellSize();
    const totalSize = cellSize * SIZE;

    boardEl.style.gridTemplateColumns = `repeat(${SIZE}, ${cellSize}px)`;
    boardEl.style.gridTemplateRows = `repeat(${SIZE}, ${cellSize}px)`;
    boardEl.style.width = `${totalSize}px`;
    boardEl.style.height = `${totalSize}px`;

    const isStarPoint = (r, c) => STAR_POINTS.some(([sr, sc]) => sr === r && sc === c);

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = r;
        cell.dataset.col = c;
        cell.id = `cell-${r}-${c}`;

        // Edge classes for trimming grid lines
        if (c === 0) cell.classList.add('col-first');
        if (c === SIZE - 1) cell.classList.add('col-last');
        if (r === 0) cell.classList.add('row-first');
        if (r === SIZE - 1) cell.classList.add('row-last');

        // Star dot
        if (isStarPoint(r, c)) {
          const dot = document.createElement('span');
          dot.className = 'star-dot';
          cell.appendChild(dot);
        }

        // Hover preview element
        const hover = document.createElement('span');
        hover.className = 'hover-preview';
        cell.appendChild(hover);

        cell.addEventListener('click', () => handleClick(r, c));
        boardEl.appendChild(cell);
      }
    }

    updateHoverColor();
  }

  function getCellSize() {
    const maxWidth = Math.min(window.innerWidth - 48, 600);
    return Math.floor(maxWidth / SIZE);
  }

  // ---------- Place piece ----------
  function handleClick(r, c) {
    if (gameOver || board[r][c] !== 0) return;

    board[r][c] = currentPlayer;
    moveCount++;

    renderPiece(r, c, currentPlayer);

    // Check win
    const winLine = checkWin(r, c);
    if (winLine) {
      gameOver = true;
      highlightWin(winLine);
      showResult(currentPlayer);
      return;
    }

    // Check draw
    if (moveCount >= SIZE * SIZE) {
      gameOver = true;
      showDraw();
      return;
    }

    // Switch turn
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updateStatus();
    updateHoverColor();
  }

  function renderPiece(r, c, player) {
    const cell = document.getElementById(`cell-${r}-${c}`);
    cell.classList.add('occupied');

    // Remove previous last-move highlight
    if (lastMove) {
      const prev = document.getElementById(`cell-${lastMove[0]}-${lastMove[1]}`);
      const prevPiece = prev.querySelector('.piece');
      if (prevPiece) prevPiece.classList.remove('last-move');
    }

    const piece = document.createElement('div');
    piece.className = `piece ${player === 1 ? 'black' : 'white'} last-move`;
    cell.appendChild(piece);

    // Hide star dot if present
    const starDot = cell.querySelector('.star-dot');
    if (starDot) starDot.style.display = 'none';

    lastMove = [r, c];
  }

  // ---------- Win detection ----------
  function checkWin(r, c) {
    const player = board[r][c];
    const directions = [
      [0, 1],  // horizontal
      [1, 0],  // vertical
      [1, 1],  // diagonal ↘
      [1, -1]  // diagonal ↙
    ];

    for (const [dr, dc] of directions) {
      const line = [[r, c]];

      // Forward
      for (let i = 1; i < WIN_COUNT; i++) {
        const nr = r + dr * i;
        const nc = c + dc * i;
        if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) break;
        if (board[nr][nc] !== player) break;
        line.push([nr, nc]);
      }

      // Backward
      for (let i = 1; i < WIN_COUNT; i++) {
        const nr = r - dr * i;
        const nc = c - dc * i;
        if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) break;
        if (board[nr][nc] !== player) break;
        line.push([nr, nc]);
      }

      if (line.length >= WIN_COUNT) return line;
    }

    return null;
  }

  function highlightWin(line) {
    for (const [wr, wc] of line) {
      const cell = document.getElementById(`cell-${wr}-${wc}`);
      const piece = cell.querySelector('.piece');
      if (piece) piece.classList.add('win-piece');
    }
  }

  // ---------- Status & UI ----------
  function updateStatus() {
    const name = currentPlayer === 1 ? '黑子' : '白子';
    statusText.textContent = `輪到 ${name} 落子`;
    statusIndicator.className = `status-indicator ${currentPlayer === 1 ? 'black' : 'white'}`;
    statusBar.classList.remove('win');
  }

  function updateHoverColor() {
    const hovers = document.querySelectorAll('.hover-preview');
    const cls = currentPlayer === 1 ? 'black' : 'white';
    hovers.forEach(h => {
      h.classList.remove('black', 'white');
      h.classList.add(cls);
    });
  }

  function showResult(winner) {
    const name = winner === 1 ? '⚫ 黑子' : '⚪ 白子';
    statusText.textContent = `${name} 獲勝！`;
    statusBar.classList.add('win');
    statusIndicator.className = `status-indicator ${winner === 1 ? 'black' : 'white'}`;

    modalTitle.textContent = `🎉 ${name} 獲勝！`;
    modalDesc.textContent = '恭喜！如要再來一局，請點擊下方按鈕。';
    showModal();
  }

  function showDraw() {
    statusText.textContent = '平局！棋盤已滿';
    statusBar.classList.add('win');

    modalTitle.textContent = '🤝 平局！';
    modalDesc.textContent = '棋盤已滿，雙方不分勝負。';
    showModal();
  }

  function showModal() {
    modalOverlay.classList.add('active');
  }

  function hideModal() {
    modalOverlay.classList.remove('active');
  }

  // ---------- Events ----------
  restartBtn.addEventListener('click', init);
  modalBtn.addEventListener('click', init);

  // Responsive resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Re-render board keeping state
      rebuildBoardFromState();
    }, 200);
  });

  function rebuildBoardFromState() {
    const cellSize = getCellSize();
    const totalSize = cellSize * SIZE;
    boardEl.style.gridTemplateColumns = `repeat(${SIZE}, ${cellSize}px)`;
    boardEl.style.gridTemplateRows = `repeat(${SIZE}, ${cellSize}px)`;
    boardEl.style.width = `${totalSize}px`;
    boardEl.style.height = `${totalSize}px`;

    // Rebuild all cells
    boardEl.innerHTML = '';
    const isStarPoint = (r, c) => STAR_POINTS.some(([sr, sc]) => sr === r && sc === c);

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = r;
        cell.dataset.col = c;
        cell.id = `cell-${r}-${c}`;

        if (c === 0) cell.classList.add('col-first');
        if (c === SIZE - 1) cell.classList.add('col-last');
        if (r === 0) cell.classList.add('row-first');
        if (r === SIZE - 1) cell.classList.add('row-last');

        // Star dot
        const hasStar = isStarPoint(r, c);
        if (hasStar && board[r][c] === 0) {
          const dot = document.createElement('span');
          dot.className = 'star-dot';
          cell.appendChild(dot);
        }

        // Hover preview
        const hover = document.createElement('span');
        hover.className = `hover-preview ${currentPlayer === 1 ? 'black' : 'white'}`;
        cell.appendChild(hover);

        // Existing piece
        if (board[r][c] !== 0) {
          cell.classList.add('occupied');
          const piece = document.createElement('div');
          const color = board[r][c] === 1 ? 'black' : 'white';
          piece.className = `piece ${color}`;
          if (lastMove && lastMove[0] === r && lastMove[1] === c) {
            piece.classList.add('last-move');
          }
          cell.appendChild(piece);
        }

        cell.addEventListener('click', () => handleClick(r, c));
        boardEl.appendChild(cell);
      }
    }
  }

  // ---------- Start ----------
  init();
})();
