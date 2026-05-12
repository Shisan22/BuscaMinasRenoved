import React, { useState, useEffect } from "react";
import { GameState, LEVELS, createBoard, Cell, revealEmptyCells, checkWin } from "../lib/minesweeper";
import { Flag, Bomb, Smile, Skull, Trophy } from "lucide-react";
import { cn } from "../lib/utils";
import confetti from "canvas-confetti";
import { MatrixRain } from "./MatrixRain";
import { playWinSound, playLoseSound } from "../lib/audio";

export function ClassicMode() {
  const [level, setLevel] = useState(0);
  const [game, setGame] = useState<GameState | null>(null);
  const [matrixMode, setMatrixMode] = useState(false);
  const [clicksCount, setClicksCount] = useState(0);

  const initGame = (lvlIndex: number) => {
    const lvl = LEVELS[lvlIndex];
    setGame({
      board: createBoard(lvl.rows, lvl.cols, lvl.mines),
      status: "playing",
      minesLeft: lvl.mines,
      startTime: null,
      timeElapsed: 0,
    });
    // We intentionally don't reset matrixMode here so it persists across retries if active
    setClicksCount(0);
  };

  useEffect(() => {
    initGame(level);
  }, [level]);

  useEffect(() => {
    let interval: any;
    if (game?.status === "playing" && game.startTime) {
      interval = setInterval(() => {
        setGame(g => g ? { ...g, timeElapsed: Math.floor((Date.now() - g.startTime!) / 1000) } : null);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [game?.status, game?.startTime]);

  const handleEasterEgg = () => {
    if (clicksCount + 1 >= 5) {
      setMatrixMode(prev => !prev);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ["#00ff00", "#008800"] });
      setClicksCount(0);
    } else {
      setClicksCount(c => c + 1);
    }
  };

  const handleCellClick = (r: number, c: number, rightClick: boolean = false) => {
    if (!game || game.status !== "playing") return;

    let newBoard = game.board.map(row => row.map(cell => ({...cell})));
    let cell = newBoard[r][c];

    const isFirstClick = !game.startTime && !rightClick;
    const now = Date.now();

    if (isFirstClick) {
      const oldBoard = game.board;
      const lvl = LEVELS[level];
      newBoard = createBoard(lvl.rows, lvl.cols, lvl.mines, {r, c});
      // Restore flags that were placed before the first left-click
      for (let ir = 0; ir < lvl.rows; ir++) {
        for (let ic = 0; ic < lvl.cols; ic++) {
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
      
      const minesChange = newStatus === "flagged" ? -1 : 1;
      
      setGame(prev => ({
        ...prev!,
        board: newBoard,
        minesLeft: prev!.minesLeft + minesChange,
        startTime: prev!.startTime || now
      }));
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
      setGame(prev => ({ ...prev!, board: newBoard, status: "lost" }));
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

    setGame(prev => ({
      ...prev!,
      board: newBoard,
      status: won ? "won" : "playing",
      startTime: prev!.startTime || now
    }));
  };

  const calculateScore = () => {
    if (!game) return 0;
    const lvl = LEVELS[level];
    const difficultyMultiplier = (level + 1) * 1.5;
    
    if (game.status === "won") {
      const baseScore = lvl.mines * 1000;
      const timeBonus = Math.max(0, 1000 - game.timeElapsed * 10);
      return Math.floor((baseScore + timeBonus) * difficultyMultiplier);
    } else if (game.status === "lost") {
      // Score based on correctly flagged mines and revealed empty space
      let correctFlags = 0;
      let revealedSafe = 0;
      game.board.forEach(row => row.forEach(cell => {
        if (cell.isMine && cell.status === "flagged") correctFlags++;
        if (!cell.isMine && cell.status === "revealed") revealedSafe++;
      }));
      return Math.floor((correctFlags * 500 + revealedSafe * 10) * difficultyMultiplier);
    }
    return 0;
  };

  if (!game) return null;

  return (
    <div className={cn("flex flex-col xl:flex-row items-start gap-6 md:gap-10 max-w-6xl mx-auto w-full", matrixMode ? "font-mono relative" : "")}>
      <MatrixRain active={matrixMode} />
      
      <div className="flex-1 w-full flex flex-col justify-center items-center">
        <div className={cn(
          "p-4 md:p-8 select-none transition-colors duration-1000 bg-[#0a0a0a] w-full relative overflow-hidden brutal-border",
          matrixMode ? "border-[#00ff00] shadow-[0_0_30px_rgba(0,255,0,0.4)]" : "",
          game.status === "lost" ? "brutal-border-accent bg-[#110505] shadow-[4px_4px_0_#FF3E00]" : ""
        )}>
          <div className="bg-grid absolute inset-0 opacity-10 pointer-events-none"></div>
          
          {(game.status === "lost" || game.status === "won") && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm animate-in fade-in">
              <h2 className={cn("text-5xl md:text-6xl font-display uppercase tracking-widest mb-4", game.status === "won" ? (matrixMode ? "text-[#00ff00]" : "text-[#00F0FF]") : "text-[#FF3E00]")}>
                {game.status === "won" ? "VICTORIA" : "GAME OVER"}
              </h2>
              <div className="flex gap-12 mb-8 text-center p-6 border border-[#444444] bg-[#050505]">
                <div>
                  <p className="text-[#444444] text-xs font-bold tracking-widest uppercase mb-2">Puntuación</p>
                  <p className={cn("text-4xl md:text-5xl font-display", matrixMode ? "text-[#00ff00]" : "text-white")}>{calculateScore().toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[#444444] text-xs font-bold tracking-widest uppercase mb-2">Tiempo</p>
                  <p className="text-4xl md:text-5xl font-display text-white">{game.timeElapsed}s</p>
                </div>
              </div>
              <button 
                onClick={() => initGame(level)}
                className="btn-primary"
              >
                Reintentar Misión
              </button>
            </div>
          )}

          <div className={cn(
            "flex flex-col sm:flex-row justify-between items-center mb-6 md:mb-8 px-4 sm:px-6 py-4 border relative z-10 bg-[#050505] gap-4 sm:gap-0",
            matrixMode ? "border-[#00ff00]" : "border-[#444444]"
          )}>
            <div className={cn("text-3xl font-display flex gap-3 items-center", matrixMode ? "text-[#00ff00]" : "text-[#FF3E00]")}>
              <Flag className="w-6 h-6" /> 
              {game.minesLeft.toString().padStart(3, '0')}
            </div>
            
            <button 
              onClick={() => {
                if (game.status === "playing") handleEasterEgg();
                else initGame(level);
              }}
              className={cn(
                "p-3 transition-transform hover:scale-110 active:scale-95 cursor-pointer bg-transparent border-none",
                matrixMode ? "text-[#00ff00]" : "text-white"
              )}
            >
              {game.status === "playing" ? <Smile className="w-8 h-8" /> : 
               game.status === "won" ? <Trophy className="w-8 h-8 text-yellow-400" /> : 
               <Skull className="w-8 h-8 text-[#FF3E00]" />}
            </button>

            <div className={cn("text-3xl font-display", matrixMode ? "text-[#00ff00]" : "text-[#FF3E00]")}>
              {game.timeElapsed.toString().padStart(3, '0')}
            </div>
          </div>

          <div className="w-full overflow-x-auto flex justify-center pb-4 scrollbar-hide relative z-10">
            <div 
              className={cn("grid gap-[1px] p-[1px] border mx-auto", matrixMode ? "bg-[#00ff00]/30 border-[#00ff00]/50" : "bg-[#444444] border-[#444444]")}
              style={{ gridTemplateColumns: `repeat(${LEVELS[level].cols}, min-content)` }}
              onContextMenu={e => e.preventDefault()}
            >
              {game.board.map((row, r) =>
                row.map((cell, c) => (
                  <CellView 
                    key={`${r}-${c}`}
                    cell={cell} 
                    matrixMode={matrixMode}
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

      <div className="xl:w-80 shrink-0 flex flex-col gap-6 order-first xl:order-last">
        <h3 className="uppercase tracking-widest text-[#444444] font-bold text-lg border-b border-[#444444] pb-4">
          Seleccionar Dificultad
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {LEVELS.map((lvl, i) => (
            <button
              key={i}
              onClick={() => setLevel(i)}
              className={cn(
                "border p-4 text-center font-bold text-xl hover:bg-white hover:text-black transition-all cursor-pointer group shadow-[4px_4px_0_var(--color-theme-muted)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2",
                level === i 
                  ? matrixMode ? "bg-[#00ff00] text-black border-[#00ff00] shadow-[0_0_0_transparent]" : "bg-white text-black border-white shadow-[0_0_0_transparent] translate-x-1 translate-y-1" 
                  : "border-[#444444] text-white bg-transparent"
              )}
              title={lvl.name}
            >
              {(i + 1).toString().padStart(2, '0')}
            </button>
          ))}
        </div>
        <div className="mt-4 p-6 brutal-border bg-[#0a0a0a] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#FF3E00]"></div>
          <p className="text-xl font-display text-white mb-2">{LEVELS[level].name.toUpperCase()}</p>
          <div className="flex justify-between items-center text-[#444444] text-sm uppercase font-bold tracking-widest mt-4">
            <span>TERRENO: {LEVELS[level].rows}x{LEVELS[level].cols}</span>
            <span className="text-[#00F0FF] flex items-center gap-1"><Bomb className="w-3 h-3"/> {LEVELS[level].mines}</span>
          </div>
        </div>
      </div>

    </div>
  );
}

function CellView({ cell, matrixMode, onClick }: { key?: string, cell: Cell, matrixMode: boolean, onClick: (e: React.MouseEvent) => void }) {
  const isRevealed = cell.status === "revealed";
  const isFlagged = cell.status === "flagged";

  let content = null;
  if (isFlagged) {
    content = <Flag className={cn("w-4 h-4", matrixMode ? "text-[#00ff00]" : "text-[#FF3E00]")} />;
  } else if (isRevealed) {
    if (cell.isMine) {
      content = <Bomb className="w-5 h-5 text-black" />;
    } else if (cell.adjacentMines > 0) {
      content = cell.adjacentMines;
    }
  }

  const colors = ["", "text-[#00F0FF]", "text-[#00ff00]", "text-[#FF3E00]", "text-purple-400", "text-yellow-400", "text-cyan-400", "text-white", "text-gray-400"];
  const numColor = matrixMode ? "text-[#00ff00]" : colors[cell.adjacentMines];

  return (
    <div
      onClick={onClick}
      onContextMenu={onClick}
      className={cn(
        "w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center font-bold text-xs sm:text-sm select-none transition-colors",
        !isRevealed 
          ? matrixMode 
            ? "bg-[#050505] hover:bg-[#00ff00]/20 cursor-pointer"
            : "bg-[#222222] hover:bg-[#444444] cursor-pointer"
          : matrixMode 
            ? cell.isMine ? "bg-[#00ff00]" : "bg-[#050505]"
            : cell.isMine ? "bg-[#FF3E00]" : "bg-[#111111]",
        isRevealed && !cell.isMine && numColor
      )}
    >
      {content}
    </div>
  );
}
