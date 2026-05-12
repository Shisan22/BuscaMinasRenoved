import React, { useState, useEffect } from "react";
import { GameState, createBoard, Cell, revealEmptyCells, checkWin } from "../lib/minesweeper";
import { Flag, Bomb, Zap, Trophy, Skull, Smile } from "lucide-react";
import { cn } from "../lib/utils";
import confetti from "canvas-confetti";
import { playWinSound, playLoseSound } from "../lib/audio";

export function OriginalMode() {
  const [game, setGame] = useState<GameState | null>(null);
  const [quantumTicks, setQuantumTicks] = useState(15);

  const initGame = () => {
    setGame({
      board: createBoard(12, 12, 20),
      status: "playing",
      minesLeft: 20,
      startTime: null,
      timeElapsed: 0,
    });
    setQuantumTicks(15);
  };

  useEffect(() => {
    initGame();
  }, []);

  // Timer & Quantum Shifts
  useEffect(() => {
    let interval: any;
    if (game?.status === "playing" && game.startTime) {
      interval = setInterval(() => {
        setGame(g => g ? { ...g, timeElapsed: Math.floor((Date.now() - g.startTime!) / 1000) } : null);
        
        setQuantumTicks(t => {
          if (t <= 1) {
            triggerQuantumShift();
            return 15;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [game?.status, game?.startTime]);

  const triggerQuantumShift = () => {
    setGame(prev => {
      if (!prev || prev.status !== "playing") return prev;
      
      const newBoard = prev.board.map(row => row.map(cell => ({...cell})));
      
      // Find unrevealed mines and unrevealed safes
      const unrevealedMines: {r: number, c: number}[] = [];
      const unrevealedSafes: {r: number, c: number}[] = [];
      
      for(let r=0; r<newBoard.length; r++) {
        for(let c=0; c<newBoard[0].length; c++) {
          const cell = newBoard[r][c];
          if (cell.status === "hidden" || cell.status === "flagged") {
            if (cell.isMine) unrevealedMines.push({r, c});
            else unrevealedSafes.push({r, c});
          }
        }
      }

      if (unrevealedMines.length === 0 || unrevealedSafes.length === 0) return prev; // Cannot shift

      // Shift 1 to 3 mines depending on what's left
      const shiftedCount = Math.min(3, Math.floor(unrevealedMines.length / 2), unrevealedSafes.length);
      if (shiftedCount <= 0) return prev;

      // Shuffle arrays
      unrevealedMines.sort(() => Math.random() - 0.5);
      unrevealedSafes.sort(() => Math.random() - 0.5);

      for (let i = 0; i < shiftedCount; i++) {
        const m = unrevealedMines[i];
        const s = unrevealedSafes[i];
        
        // Swap
        newBoard[m.r][m.c].isMine = false;
        newBoard[s.r][s.c].isMine = true;
      }

      // Recalculate adjacent mines
      for(let r=0; r<newBoard.length; r++) {
        for(let c=0; c<newBoard[0].length; c++) {
          if (!newBoard[r][c].isMine) {
            let count = 0;
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = r + dr;
                const nc = c + dc;
                if (nr >= 0 && nr < newBoard.length && nc >= 0 && nc < newBoard[0].length) {
                  if (newBoard[nr][nc].isMine) count++;
                }
              }
            }
            newBoard[r][c].adjacentMines = count;
          }
        }
      }

      return { ...prev, board: newBoard };
    });
  };

  const handleCellClick = (r: number, c: number, rightClick: boolean = false) => {
    if (!game || game.status !== "playing") return;

    let newBoard = [...game.board.map(row => [...row])];
    let cell = newBoard[r][c];

    const isFirstClick = !game.startTime && !rightClick;
    const now = Date.now();

    if (isFirstClick) {
      const oldBoard = game.board;
      newBoard = createBoard(12, 12, 20, {r, c});
      // Restore flags that were placed before the first left-click
      for (let ir = 0; ir < 12; ir++) {
        for (let ic = 0; ic < 12; ic++) {
          if (oldBoard[ir][ic].status === "flagged" && r !== ir && c !== ic) {
            newBoard[ir][ic].status = "flagged";
          }
        }
      }
      cell = newBoard[r][c];
    }

    if (rightClick) {
      if (cell.status === "revealed") return;
      const newStatus = cell.status === "hidden" ? "flagged" : "hidden";
      newBoard[r][c] = { ...cell, status: newStatus };
      setGame(prev => prev ? {
        ...prev,
        board: newBoard,
        minesLeft: prev.minesLeft + (newStatus === "flagged" ? -1 : 1),
        startTime: prev.startTime || now
      } : null);
      return;
    }

    if (cell.status === "flagged" || cell.status === "revealed") return;

    if (cell.isMine) {
      for(let i=0; i<newBoard.length; i++) {
        for(let j=0; j<newBoard[0].length; j++) {
          if (newBoard[i][j].isMine) newBoard[i][j].status = "revealed";
        }
      }
      playLoseSound();
      setGame(prev => prev ? { ...prev, board: newBoard, status: "lost" } : null);
      return;
    }

    newBoard[r][c].status = "revealed";
    if (cell.adjacentMines === 0) {
      revealEmptyCells(newBoard, r, c);
    }

    const won = checkWin(newBoard);
    if (won) {
        confetti({ particleCount: 150, spread: 100 });
        playWinSound();
    }

    setGame(prev => prev ? {
      ...prev,
      board: newBoard,
      status: won ? "won" : "playing",
      startTime: prev.startTime || now
    } : null);
  };

  const calculateScore = () => {
    if (!game) return 0;
    
    let correctFlags = 0;
    let revealedSafe = 0;
    game.board.forEach(row => row.forEach(cell => {
      if (cell.isMine && cell.status === "flagged") correctFlags++;
      if (!cell.isMine && cell.status === "revealed") revealedSafe++;
    }));
    
    if (game.status === "won") {
        const baseScore = 20000;
        const timeBonus = Math.max(0, 10000 - game.timeElapsed * 20);
        return Math.floor(baseScore + timeBonus); 
    } else {
        return Math.floor(correctFlags * 800 + revealedSafe * 30);
    }
  };

  if (!game) return null;

  return (
    <div className="flex flex-col xl:flex-row items-start gap-6 md:gap-10 max-w-6xl mx-auto w-full">

      <div className="flex-1 w-full flex flex-col justify-center items-center">
        <div className={cn(
          "p-4 md:p-8 relative overflow-hidden transition-all duration-300 bg-[#0a0a0a] w-full brutal-border",
          game.status === "lost" ? "brutal-border-accent bg-[#110505] shadow-[4px_4px_0_#FF3E00]" : 
          game.status === "won" ? "border-2 border-[#00F0FF] shadow-[4px_4px_0_#00F0FF]" : 
          quantumTicks <= 3 && game.startTime ? "shadow-[4px_4px_0_var(--color-theme-muted)] border-2 border-[#FF3E00]" : "shadow-[4px_4px_0_var(--color-theme-muted)]"
        )}>
          <div className="bg-grid absolute inset-0 opacity-10 pointer-events-none"></div>
          
          {(game.status === "lost" || game.status === "won") && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm animate-in fade-in">
              <h2 className={cn("text-5xl md:text-6xl font-display uppercase tracking-widest mb-4", game.status === "won" ? "text-[#00F0FF]" : "text-[#FF3E00]")}>
                {game.status === "won" ? "SUPERVIVIENTE" : "GAME OVER"}
              </h2>
              <div className="flex gap-12 mb-8 text-center p-6 border border-[#FF3E00]/30 bg-[#050505]">
                <div>
                  <p className="text-[#FF3E00] text-xs font-bold tracking-widest uppercase mb-2">Puntuación</p>
                  <p className="text-4xl md:text-5xl font-display text-white">{calculateScore().toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[#FF3E00] text-xs font-bold tracking-widest uppercase mb-2">Tiempo</p>
                  <p className="text-4xl md:text-5xl font-display text-white">{game.timeElapsed}s</p>
                </div>
              </div>
              <button 
                onClick={initGame}
                className="btn-primary !border-[#FF3E00] shadow-[6px_6px_0_rgba(255,62,0,0.4)]"
              >
                Reintentar Anomaly
              </button>
            </div>
          )}

          {/* Progress bar logic for quantum shift */}
          {game.status === "playing" && game.startTime && (
            <div className="absolute top-0 left-0 h-1 bg-[#444444] w-full">
              <div 
                className={cn("h-full transition-all duration-1000 ease-linear", quantumTicks <= 3 ? "bg-[#FF3E00]" : "bg-white")}
                style={{ width: `${(15 - quantumTicks) / 15 * 100}%` }}
              />
            </div>
          )}

          <div className="flex flex-col sm:flex-row justify-between items-center mb-6 md:mb-8 px-4 sm:px-6 py-4 border border-[#FF3E00]/30 mt-4 gap-4 sm:gap-0 relative z-10 bg-[#050505]">
            <div className="text-3xl font-display flex gap-3 items-center text-[#FF3E00]">
              <Flag className="w-6 h-6" /> 
              {game.minesLeft.toString().padStart(3, '0')}
            </div>
            
            <button 
              onClick={initGame}
              className="p-3 transition-transform hover:scale-110 active:scale-95 cursor-pointer bg-transparent border-none text-[#FF3E00]"
            >
               {game.status === "playing" ? <Smile className="w-8 h-8" /> : 
               game.status === "won" ? <Trophy className="w-8 h-8" /> : 
               <Skull className="w-8 h-8" />}
            </button>

            <div className="text-3xl font-display text-[#FF3E00]">
              {game.timeElapsed.toString().padStart(3, '0')}
            </div>
          </div>

          <div className="w-full overflow-x-auto flex justify-center pb-4 scrollbar-hide relative z-10">
            <div 
              className="grid gap-[1px] p-[1px] border border-[#FF3E00] mx-auto bg-[#FF3E00]/20"
              style={{ gridTemplateColumns: `repeat(12, min-content)` }}
              onContextMenu={e => e.preventDefault()}
            >
              {game.board.map((row, r) =>
                row.map((cell, c) => (
                  <OriginalCellView 
                    key={`${r}-${c}`}
                    cell={cell} 
                    quantumDanger={quantumTicks <= 3 && cell.status === "hidden" && game.startTime !== null}
                    onClick={(e) => {
                      e.preventDefault();
                      handleCellClick(r, c, e.type === "contextmenu");
                    }}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="xl:w-64 w-full shrink-0 flex flex-col gap-4 brutal-border p-6 text-[#FF3E00] order-first xl:order-last bg-[#0a0a0a]">
        <h3 className="uppercase tracking-widest text-xs font-bold flex items-center justify-between">
          <span>Pulse Alert</span>
          <Zap className="w-4 h-4 animate-pulse" />
        </h3>
        <div className="font-display text-6xl my-4">
           {quantumTicks.toString().padStart(2, '0')}
        </div>
        <p className="text-xs uppercase tracking-widest leading-relaxed">
          Warning: Unrevealed anomalies will shift locations when the timer expires. Safe zones may become hostile.
        </p>
      </div>

    </div>
  );
}

function OriginalCellView({ cell, quantumDanger, onClick }: { key?: string, cell: Cell, quantumDanger: boolean, onClick: (e: React.MouseEvent) => void }) {
  const isRevealed = cell.status === "revealed";
  const isFlagged = cell.status === "flagged";

  let content = null;
  if (isFlagged) {
    content = <Flag className="w-4 h-4 text-[#FF3E00]" />;
  } else if (isRevealed) {
    if (cell.isMine) {
      content = <Bomb className="w-5 h-5 text-white" />;
    } else if (cell.adjacentMines > 0) {
      content = cell.adjacentMines;
    }
  }

  const colors = ["", "text-white", "text-white", "text-white", "text-white", "text-white", "text-white", "text-white", "text-white"];

  return (
    <div
      onClick={onClick}
      onContextMenu={onClick}
      className={cn(
        "w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center font-bold text-xs sm:text-sm select-none transition-all duration-300 border border-transparent",
        !isRevealed 
          ? `bg-[#222222] hover:bg-[#FF3E00]/20 cursor-pointer 
             ${quantumDanger ? 'bg-[#FF3E00]/30 border-[#FF3E00]/50 animate-pulse' : ''}`
          : cell.isMine 
            ? "bg-[#FF3E00]" 
            : "bg-[#050505] border-[#222222]",
        isRevealed && !cell.isMine && colors[cell.adjacentMines]
      )}
    >
      {content}
    </div>
  );
}
