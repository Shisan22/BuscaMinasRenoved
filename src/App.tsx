import React, { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, signInWithGoogle, signOut } from "./lib/firebase";
import { MainMenu } from "./components/MainMenu";
import { ClassicMode } from "./components/ClassicMode";
import { MultiplayerMode } from "./components/MultiplayerMode";
import { OriginalMode } from "./components/OriginalMode";
import { Loader2 } from "lucide-react";
import confetti from "canvas-confetti";

export type Screen = "menu" | "classic" | "multiplayer" | "original";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<Screen>("menu");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#050505] text-[#00F0FF]">
        <Loader2 className="w-12 h-12 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row h-auto lg:h-screen w-full bg-[#050505] text-white font-sans overflow-x-hidden lg:overflow-hidden overflow-y-auto">
      {/* Sidebar */}
      <div className="w-full lg:w-80 xl:w-96 border-b lg:border-b-0 lg:border-r border-[#444444] p-6 lg:p-10 flex flex-col justify-between shrink-0 lg:h-full overflow-y-auto relative z-10 bg-[#050505] shadow-[10px_0_30px_rgba(0,0,0,0.5)]">
        <div className="bg-dots absolute inset-0 opacity-20 pointer-events-none"></div>
        <div className="auth-section relative z-10">
          <h2 
            className="font-display text-4xl sm:text-5xl lg:text-3xl xl:text-4xl mb-6 lg:mb-8 cursor-pointer hover:text-[#00F0FF] transition-colors relative glitch-hover select-none"
            onClick={() => setCurrentScreen("menu")}
            data-text="BUSCAMINAS RENOVED"
          >
            <span className="text-[#00F0FF] text-xs lg:text-sm absolute -top-5 lg:-top-6 left-0 animate-pulse">● REC REC</span>
            BUSCAMINAS<br/>RENOVED
          </h2>
          
          {!user ? (
            <>
              <p className="text-xs uppercase tracking-widest text-[#444444] mb-4">Accede a tus estadísticas y rango</p>
              <button 
                onClick={() => signInWithGoogle()}
                className="btn-primary mb-4 w-full flex items-center justify-center gap-2"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                INGRESAR (G)
              </button>
            </>
          ) : (
            <>
              <p className="text-xs uppercase tracking-widest text-[#00F0FF] mb-4">Jugador Activo</p>
              <div className="mb-8">
                <p className="font-bold text-lg truncate" title={user.displayName || "Unknown"}>{user.displayName}</p>
                <p className="text-xs text-[#444444] uppercase">{user.email}</p>
              </div>
              
              <button 
                onClick={() => signOut()}
                className="w-full bg-transparent border border-[#444444] text-[#444444] py-3 text-xs uppercase tracking-widest font-bold hover:border-[#FF3E00] hover:text-[#FF3E00] transition-colors cursor-pointer"
              >
                Desconectar
              </button>
            </>
          )}
        </div>
        
        <div className="footer mt-8 lg:mt-0">
          <p className="text-[10px] text-[#444444] tracking-tighter uppercase leading-tight">
            SYSTEM V.2.0.4<br/>BUSCAMINAS_RENOVED
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6 lg:p-10 flex flex-col h-full lg:overflow-y-auto relative bg-[#050505]">
        <div className="bg-grid absolute inset-0 opacity-20 pointer-events-none"></div>
        <div className="scanlines"></div>
        {/* Main top header */}
        <div className="flex flex-col md:flex-row justify-between items-start mb-8 lg:mb-12 shrink-0 relative z-10 w-full max-w-6xl mx-auto gap-4">
          <h1 className="font-display text-5xl md:text-7xl xl:text-8xl tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-neutral-500 animate-gradient-x">
            {currentScreen === 'menu' ? 'INICIO' : 
             currentScreen === 'classic' ? 'CLÁSICO' :
             currentScreen === 'multiplayer' ? 'VERSUS' : 'PULSO'}
          </h1>
          <div className="text-left md:text-right flex flex-col items-start md:items-end w-full md:w-auto">
            <p className="text-xs uppercase tracking-widest text-[#00F0FF]">Estado: {user ? 'En Línea' : 'Desconectado'}</p>
            <p className="text-xs uppercase tracking-widest text-[#FF3E00]">Jugadores Activos: 12,408</p>
          </div>
        </div>

        {/* Dynamic content rendering */}
        <div className="flex-1 flex flex-col relative z-10 w-full max-w-6xl mx-auto">
          {!user ? (
            <div className="flex items-center justify-center flex-1 py-12">
              <div className="text-center bg-[#0a0a0a] brutal-border p-12 max-w-md relative overflow-hidden">
                <div className="bg-dots absolute inset-0 opacity-10 pointer-events-none"></div>
                <div className="relative z-10">
                  <p className="text-4xl lg:text-5xl font-bold text-[#FF3E00] uppercase tracking-widest font-display mb-6 glitch-hover select-none" data-text="ACCESO DENEGADO">Acceso<br/>Denegado</p>
                  <p className="text-[#888888] text-sm uppercase tracking-widest font-bold mb-8">Autenticarse para acceder al protocolo</p>
                  <button onClick={signInWithGoogle} className="btn-primary w-full shadow-[6px_6px_0_rgba(255,62,0,0.4)]">
                    Iniciar Secuencia
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {currentScreen === "menu" && <MainMenu setScreen={setCurrentScreen} />}
              {currentScreen === "classic" && <ClassicMode />}
              {currentScreen === "multiplayer" && <MultiplayerMode user={user} />}
              {currentScreen === "original" && <OriginalMode />}
            </>
          )}
        </div>
        
        <div className="mt-8 pt-6 border-t border-[#444444] flex flex-col md:flex-row justify-between items-start md:items-center shrink-0 relative z-10 w-full max-w-6xl mx-auto gap-6 lg:gap-0">
          <div className="flex gap-8 lg:gap-12">
            <div className="stat">
              <p className="text-[10px] text-[#444444] uppercase">Récord Mundial</p>
              <p className="font-bold text-lg">00:42.11</p>
            </div>
            <div className="stat">
              <p className="text-[10px] text-[#444444] uppercase">Tu Mejor Tiempo</p>
              <p className="font-bold text-lg text-[#00F0FF]">01:05.90</p>
            </div>
          </div>
          <div className="text-[#444444] text-xs uppercase tracking-widest font-bold">
            <span className="text-[#FF3E00] mr-2 block md:inline mb-1 md:mb-0">TIP:</span>
            Clic Derecho (o Mantén presionado) para marcar
          </div>
        </div>
      </div>
    </div>
  );
}
