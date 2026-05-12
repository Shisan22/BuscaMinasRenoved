import React, { useState, useEffect } from "react";
import { User } from "firebase/auth";
import { db } from "../lib/firebase";
import { collection, doc, query, where, onSnapshot, setDoc, updateDoc, serverTimestamp, getDoc } from "firebase/firestore";
import { createBoard, CellStatus, Cell, Board, checkWin, revealEmptyCells } from "../lib/minesweeper";
import { Loader2, Plus, Users, Flag, Bomb, Sword, Trophy } from "lucide-react";
import { cn } from "../lib/utils";
import confetti from "canvas-confetti";
import { playWinSound, playLoseSound } from "../lib/audio";

interface MPGame {
  id: string;
  status: "waiting" | "in_progress" | "finished";
  hostId: string;
  guestId: string;
  boardState: string;
  turnId: string;
  hostScore: number;
  guestScore: number;
  winnerId: string;
}

export function MultiplayerMode({ user }: { user: User }) {
  const [games, setGames] = useState<MPGame[]>([]);
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [activeGame, setActiveGame] = useState<MPGame | null>(null);
  const [loading, setLoading] = useState(true);
  const prevGameStatusRef = React.useRef<string | null>(null);

  // Load available games
  useEffect(() => {
    if (activeGameId) return;
    
    const q = query(collection(db, "multiplayer_games"), where("status", "in", ["waiting", "in_progress"]));
    const unsub = onSnapshot(q, (snap) => {
      const gList: MPGame[] = [];
      snap.forEach(doc => {
        const d = doc.data() as MPGame;
        d.id = doc.id;
        if (d.status === "waiting" || d.hostId === user.uid || d.guestId === user.uid) {
          gList.push(d);
        }
      });
      setGames(gList);
      setLoading(false);
    });

    return () => unsub();
  }, [activeGameId, user.uid]);

  // Load active game
  useEffect(() => {
    if (!activeGameId) {
      setActiveGame(null);
      return;
    }
    const unsub = onSnapshot(doc(db, "multiplayer_games", activeGameId), (docSnap) => {
      if (docSnap.exists()) {
        const d = docSnap.data() as MPGame;
        d.id = docSnap.id;
        setActiveGame(d);
        if (d.status === "finished" && prevGameStatusRef.current !== "finished") {
          if (d.winnerId === user.uid) {
             confetti();
             playWinSound();
          } else if (d.winnerId !== "draw") {
             playLoseSound();
          }
        }
        prevGameStatusRef.current = d.status;
      }
    });

    return () => unsub();
  }, [activeGameId, user.uid, activeGame]);

  const generateGameId = () => Math.random().toString(36).substring(2, 9);

  const handleCreateGame = async () => {
    try {
      const gId = generateGameId();
      const newBoard = createBoard(12, 12, 25);
      
      await setDoc(doc(db, "multiplayer_games", gId), {
        status: "waiting",
        hostId: user.uid,
        guestId: "",
        boardState: JSON.stringify(newBoard),
        turnId: user.uid, // host starts
        hostScore: 0,
        guestScore: 0,
        winnerId: "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setActiveGameId(gId);
    } catch (error) {
      console.error(error);
      alert("Error al crear juego.");
    }
  };

  const handleJoinGame = async (gameId: string) => {
    try {
      await updateDoc(doc(db, "multiplayer_games", gameId), {
        status: "in_progress",
        guestId: user.uid,
        updatedAt: serverTimestamp(),
      });
      setActiveGameId(gameId);
    } catch (error) {
      console.error(error);
      alert("Error al unirse.");
    }
  };

  const handleLeaveGame = () => {
    setActiveGameId(null);
  };

  const handleCellClick = async (r: number, c: number) => {
    if (!activeGame || activeGame.status !== "in_progress" || activeGame.turnId !== user.uid) return;

    try {
      const board: Board = JSON.parse(activeGame.boardState);
      const cell = board[r][c];

      if (cell.status === "revealed") return;

      let newHostScore = activeGame.hostScore;
      let newGuestScore = activeGame.guestScore;
      let newTurnId = activeGame.turnId;
      
      cell.status = "revealed";

      if (cell.isMine) {
        if (user.uid === activeGame.hostId) newHostScore++;
        else newGuestScore++;
      } else {
        if (cell.adjacentMines === 0) {
          revealEmptyCells(board, r, c);
        }
        newTurnId = user.uid === activeGame.hostId ? activeGame.guestId : activeGame.hostId;
      }

      let minesRevealed = 0;
      for(let ir=0; ir<board.length; ir++){
        for(let jc=0; jc<board[0].length; jc++){
            if(board[ir][jc].isMine && board[ir][jc].status === "revealed") minesRevealed++;
        }
      }

      const totalMines = 25; 
      const isFinished = minesRevealed === totalMines;
      let winnerId = "";
      if (isFinished) {
         winnerId = newHostScore > newGuestScore ? activeGame.hostId : (newGuestScore > newHostScore ? activeGame.guestId : "draw");
      }

      await updateDoc(doc(db, "multiplayer_games", activeGame.id), {
        boardState: JSON.stringify(board),
        turnId: newTurnId,
        hostScore: newHostScore,
        guestScore: newGuestScore,
        status: isFinished ? "finished" : "in_progress",
        winnerId: winnerId,
        updatedAt: serverTimestamp()
      });

    } catch (e) {
      console.error("error updating cell", e);
    }
  };


  if (loading) return <div className="flex justify-center flex-1 items-center py-20"><Loader2 className="animate-spin text-[#00F0FF] w-10 h-10" /></div>;

  if (activeGameId && activeGame) {
    const isHost = activeGame.hostId === user.uid;
    const isMyTurn = activeGame.turnId === user.uid;
    const board: Board = JSON.parse(activeGame.boardState);

    return (
      <div className="mx-auto max-w-5xl flex flex-col items-center w-full relative z-10">
        <div className="w-full flex flex-col md:flex-row justify-between items-center mb-8 bg-[#050505] p-4 md:p-6 border border-[#444444] shadow-xl gap-4 md:gap-0">
          <div className="flex gap-2 md:gap-4 items-center">
            <button onClick={handleLeaveGame} className="text-xs md:text-sm font-bold text-[#444444] uppercase tracking-widest hover:text-white mr-2 md:mr-4 border border-[#444444] px-3 md:px-4 py-2 hover:border-white transition-colors cursor-pointer">Abortar</button>
            <div className="flex flex-col">
              <span className={cn("text-2xl md:text-3xl font-display", isHost ? "text-[#00F0FF]" : "text-[#444444]")}>
                H: {activeGame.hostScore}
              </span>
            </div>
            <span className="text-2xl md:text-3xl font-display text-[#FF3E00] opacity-50 px-2 md:px-4">VS</span>
            <div className="flex flex-col text-right">
             <span className={cn("text-2xl md:text-3xl font-display", !isHost ? "text-[#00F0FF]" : "text-[#444444]")}>
                G: {activeGame.guestScore}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {activeGame.status === "waiting" ? (
              <span className="animate-pulse text-[#FF3E00] border border-[#FF3E00] px-4 py-2 text-xs md:text-sm uppercase tracking-widest font-bold">Esperando J2...</span>
            ) : activeGame.status === "finished" ? (
              <span className="text-white bg-[#FF3E00] px-4 py-2 text-xs md:text-sm uppercase tracking-widest font-bold flex gap-2 items-center"><Trophy className="w-4 h-4"/> Fin De Juego</span>
            ) : (
              <span className={cn("px-4 py-2 text-xs md:text-sm uppercase tracking-widest font-bold border transition-colors", isMyTurn ? "bg-[#00F0FF] text-black border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.4)]" : "bg-transparent text-[#444444] border-[#444444]")}>
                {isMyTurn ? "TU TURNO" : "TURNO ENEMIGO"}
              </span>
            )}
          </div>
        </div>

        <div className={cn(
          "p-4 md:p-8 border bg-[#050505] transition-colors duration-300 w-full flex flex-col items-center relative overflow-hidden", 
          isMyTurn && activeGame.status === "in_progress" ? "border-[#00F0FF] shadow-[0_0_30px_-5px_rgba(0,240,255,0.2)]" : "border-[#444444]"
        )}>
          {(activeGame.status === "finished") && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm animate-in fade-in">
              <h2 className={cn("text-5xl md:text-6xl font-display uppercase tracking-widest mb-4 text-center mt-4", activeGame.winnerId === user.uid ? "text-[#00F0FF]" : activeGame.winnerId === "draw" ? "text-white" : "text-[#FF3E00]")}>
                 {activeGame.winnerId === user.uid ? "VICTORIA" : activeGame.winnerId === "draw" ? "EMPATE" : "DERROTA"}
              </h2>
              <div className="flex gap-12 mb-8 text-center p-6 border border-[#444444] bg-[#050505]">
                <div>
                  <p className="text-[#00F0FF] text-xs font-bold tracking-widest uppercase mb-2">TUS PUNTOS</p>
                  <p className="text-4xl md:text-5xl font-display text-white">{isHost ? activeGame.hostScore : activeGame.guestScore}</p>
                </div>
                <div>
                  <p className="text-[#FF3E00] text-xs font-bold tracking-widest uppercase mb-2">OPONENTE</p>
                  <p className="text-4xl md:text-5xl font-display text-white">{isHost ? activeGame.guestScore : activeGame.hostScore}</p>
                </div>
              </div>
              <button 
                onClick={handleLeaveGame}
                className="btn-primary"
              >
                Volver al Lobby
              </button>
            </div>
          )}
          <div className="w-full overflow-x-auto flex justify-center pb-4 scrollbar-hide relative z-10">
            <div 
              className={cn("grid gap-[1px] bg-[#444444] border-[#444444] border p-[1px] mx-auto transition-opacity", (!isMyTurn || activeGame.status !== "in_progress") && "opacity-60 pointer-events-none")}
              style={{ gridTemplateColumns: `repeat(12, min-content)` }}
              onContextMenu={e => e.preventDefault()}
            >
              {board.map((row, r) =>
                row.map((cell, c) => (
                  <div
                    key={`${r}-${c}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleCellClick(r, c);
                    }}
                    onContextMenu={e => e.preventDefault()}
                    className={cn(
                      "w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 flex items-center justify-center font-bold text-xs sm:text-sm md:text-base select-none transition-colors",
                      cell.status !== "revealed" 
                        ? "bg-[#222222] hover:bg-[#444444] cursor-pointer"
                        : cell.isMine 
                          ? "bg-[#FF3E00] text-white" 
                          : "bg-[#111111]",
                      cell.status === "revealed" && !cell.isMine && ["", "text-[#00F0FF]", "text-[#00ff00]", "text-[#FF3E00]", "text-purple-400", "text-yellow-400", "text-cyan-400"][cell.adjacentMines]
                    )}
                  >
                    {cell.status === "revealed" && (cell.isMine ? <Bomb className="w-5 h-5 text-white" /> : (cell.adjacentMines > 0 ? cell.adjacentMines : null))}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl w-full relative z-10">
      <div className="mb-8 md:mb-12 flex flex-col md:flex-row justify-between items-start md:items-end border-b border-[#444444] pb-6 gap-4 md:gap-0">
        <div>
          <h2 className="text-4xl md:text-5xl font-display mb-2 text-white flex items-center gap-4">MULTIJUGADOR</h2>
          <p className="text-[#444444] text-xs md:text-sm uppercase tracking-widest font-bold">Caza anomalías antes que tu oponente.</p>
        </div>
        <button
          onClick={handleCreateGame}
          className="btn-primary flex items-center gap-2 w-full md:w-auto justify-center"
        >
          <Plus className="w-5 h-5" /> CREAR PARTIDA
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {games.length === 0 ? (
          <div className="col-span-2 py-24 text-center border border-dashed border-[#444444] bg-[#050505]">
             <Users className="w-16 h-16 text-[#444444] mx-auto mb-6" />
             <p className="text-white font-bold text-xl uppercase tracking-widest font-display">No Hay Partidas</p>
             <p className="text-[#444444] text-sm tracking-widest uppercase mt-4">Inicia una sesión para permitir que los retadores se unan.</p>
          </div>
        ) : (
          games.map(g => {
            const isMine = g.hostId === user.uid || g.guestId === user.uid;
            return (
              <div key={g.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-6 brutal-border bg-[#0a0a0a] hover:brutal-border-cyan transition-all duration-300 group hover:-translate-y-1 gap-4 md:gap-0">
                <div>
                  <h4 className="font-display text-2xl text-white mb-2">SESIÓN: {g.id.toUpperCase()}</h4>
                  <div className="flex gap-3">
                     <span className={cn("text-xs px-3 py-1 font-bold uppercase tracking-widest border", g.status === "waiting" ? "border-[#FF3E00] text-[#FF3E00]" : "border-[#00F0FF] text-[#00F0FF]")}>
                        {g.status === "waiting" ? "Esperando J2" : "En Progreso"}
                     </span>
                     {isMine && <span className="text-xs px-3 py-1 font-bold uppercase tracking-widest bg-white text-black">Mi Partida</span>}
                  </div>
                </div>
                {g.status === "waiting" && g.hostId !== user.uid ? (
                  <button
                    onClick={() => handleJoinGame(g.id)}
                    className="w-full md:w-auto px-6 py-3 bg-[#00F0FF] text-black font-bold uppercase tracking-widest hover:bg-white transition-colors cursor-pointer shadow-[4px_4px_0_rgba(0,240,255,0.4)] hover:shadow-none hover:translate-x-1 hover:translate-y-1"
                  >
                    UNIRSE
                  </button>
                ) : isMine ? (
                  <button
                    onClick={() => setActiveGameId(g.id)}
                    className="w-full md:w-auto px-6 py-3 border-2 border-white text-white font-bold uppercase tracking-widest group-hover:bg-white group-hover:text-black transition-colors cursor-pointer"
                  >
                    ENTRAR
                  </button>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
