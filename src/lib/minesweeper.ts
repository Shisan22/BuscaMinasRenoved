export type CellStatus = "hidden" | "revealed" | "flagged";

export interface Cell {
  r: number;
  c: number;
  isMine: boolean;
  status: CellStatus;
  adjacentMines: number;
}

export type Board = Cell[][];

export interface GameState {
  board: Board;
  status: "playing" | "won" | "lost";
  minesLeft: number;
  startTime: number | null;
  timeElapsed: number;
}

export const LEVELS = [
  { name: "Nivel 1 (Principiante)", rows: 8, cols: 8, mines: 10 },
  { name: "Nivel 2 (Fácil)", rows: 10, cols: 10, mines: 15 },
  { name: "Nivel 3 (Intermedio)", rows: 12, cols: 12, mines: 25 },
  { name: "Nivel 4 (Avanzado)", rows: 14, cols: 14, mines: 40 },
  { name: "Nivel 5 (Experto)", rows: 16, cols: 16, mines: 60 },
  { name: "Nivel 6 (Maestro)", rows: 20, cols: 20, mines: 90 },
];

export function createBoard(rows: number, cols: number, mines: number, firstClick?: {r: number, c: number}): Board {
  const board: Board = [];
  for (let r = 0; r < rows; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({
        r,
        c,
        isMine: false,
        status: "hidden",
        adjacentMines: 0,
      });
    }
    board.push(row);
  }

  // Place mines
  let minesPlaced = 0;
  while (minesPlaced < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    // Don't place mine on first click or adjacent to first click for fair start
    const isFirstClickArea = firstClick && Math.abs(r - firstClick.r) <= 1 && Math.abs(c - firstClick.c) <= 1;
    
    if (!board[r][c].isMine && !isFirstClickArea) {
      board[r][c].isMine = true;
      minesPlaced++;
    }
  }

  // Calculate adjacent mines
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!board[r][c].isMine) {
        board[r][c].adjacentMines = countAdjacentMines(board, r, c);
      }
    }
  }

  return board;
}

function countAdjacentMines(board: Board, r: number, c: number): number {
  let count = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < board.length && nc >= 0 && nc < board[0].length) {
        if (board[nr][nc].isMine) count++;
      }
    }
  }
  return count;
}

export function revealEmptyCells(board: Board, r: number, c: number) {
  const queue: {r: number, c: number}[] = [{r, c}];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const key = `${curr.r},${curr.c}`;
    
    if (visited.has(key)) continue;
    visited.add(key);

    const cell = board[curr.r][curr.c];
    if (cell.status === "flagged") continue;
    
    cell.status = "revealed";

    if (cell.adjacentMines === 0 && !cell.isMine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = curr.r + dr;
          const nc = curr.c + dc;
          if (nr >= 0 && nr < board.length && nc >= 0 && nc < board[0].length) {
            if (board[nr][nc].status === "hidden" && !board[nr][nc].isMine) {
              queue.push({r: nr, c: nc});
            }
          }
        }
      }
    }
  }
}

export function checkWin(board: Board): boolean {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[0].length; c++) {
      const cell = board[r][c];
      if (!cell.isMine && cell.status !== "revealed") {
        return false;
      }
    }
  }
  return true;
}
