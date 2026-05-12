import React from "react";
import { Screen } from "../App";
import { motion } from "motion/react";

interface MainMenuProps {
  setScreen: (s: Screen) => void;
}

export function MainMenu({ setScreen }: MainMenuProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8 md:gap-8 flex-1 w-full items-stretch relative px-4 lg:px-0">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        onClick={() => setScreen("classic")}
        className="flex flex-col justify-between brutal-border p-8 md:p-10 transition-all duration-300 cursor-pointer hover:brutal-border-accent hover:bg-[#FF3E00]/5 group relative overflow-hidden bg-[#0a0a0a]"
      >
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity">
          <span className="font-mono text-6xl font-bold">01</span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#FF3E00]/0 to-[#FF3E00]/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div className="content relative z-10">
          <span className="text-xs uppercase tracking-widest text-[#444444] font-bold group-hover:text-[#FF3E00] transition-colors border border-[#444444] group-hover:border-[#FF3E00] px-2 py-1 inline-block mb-4">Modo 01</span>
          <h3 className="font-display text-5xl md:text-6xl mt-2 leading-none">Clásico</h3>
          <p className="text-sm text-[#888888] mt-6 font-medium leading-relaxed group-hover:text-[#bbbbbb] transition-colors max-w-[250px]">Lógica pura. Cero margen de error. 6 niveles de complejidad.</p>
          
          <div className="grid grid-cols-3 gap-3 mt-8">
            <div className="border border-[#444444] p-3 text-center font-bold text-lg group-hover:border-[#FF3E00] hover:!bg-[#FF3E00] hover:!text-white transition-all bg-[#111]">01</div>
            <div className="border border-[#444444] p-3 text-center font-bold text-lg group-hover:border-[#FF3E00] hover:!bg-[#FF3E00] hover:!text-white transition-all bg-[#111]">02</div>
            <div className="border border-[#444444] p-3 text-center font-bold text-lg group-hover:border-[#FF3E00] hover:!bg-[#FF3E00] hover:!text-white transition-all bg-[#111]">03</div>
            <div className="border border-[#444444] p-3 text-center font-bold text-lg group-hover:border-[#FF3E00] hover:!bg-[#FF3E00] hover:!text-white transition-all bg-[#111]">04</div>
            <div className="border border-[#444444] p-3 text-center font-bold text-lg group-hover:border-[#FF3E00] hover:!bg-[#FF3E00] hover:!text-white transition-all bg-[#111]">05</div>
            <div className="border border-[#444444] p-3 text-center font-bold text-lg group-hover:border-[#FF3E00] hover:!bg-[#FF3E00] hover:!text-white transition-all bg-[#111]">06</div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        onClick={() => setScreen("multiplayer")}
        className="flex flex-col justify-between bg-[#00F0FF] text-black brutal-border-cyan p-8 md:p-10 cursor-pointer hover:bg-white transition-all duration-300 group relative overflow-hidden shadow-[8px_8px_0_rgba(0,240,255,0.4)] hover:shadow-[12px_12px_0_rgba(255,255,255,0.4)] hover:-translate-y-1 hover:-translate-x-1"
      >
        <div className="content relative z-10">
          <span className="text-xs uppercase tracking-widest opacity-60 font-bold border border-black px-2 py-1 inline-block mb-4">Modo 02</span>
          <h3 className="font-display text-5xl md:text-6xl mt-2 leading-none">Versus</h3>
          <p className="text-sm opacity-80 mt-6 font-medium leading-relaxed max-w-[250px]">Batalla por el tablero. Caza más anomalías que tu oponente en juego sincrónico en tiempo real.</p>
        </div>
        <div className="flex justify-between items-center mt-8 pt-6 border-t border-black/20">
          <span className="font-bold text-xl md:text-2xl uppercase tracking-widest">Jugar Ahora</span>
          <span className="text-3xl lg:text-4xl group-hover:translate-x-4 transition-transform">&rarr;</span>
        </div>
        <div className="absolute top-0 right-0 p-4 opacity-20 pointer-events-none">
          <span className="font-mono text-6xl font-bold">02</span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        onClick={() => setScreen("original")}
        className="flex flex-col justify-between brutal-border-accent bg-[#110505] p-8 md:p-10 cursor-pointer hover:bg-[#FF3E00]/10 transition-colors group md:col-span-2 xl:col-span-1 relative overflow-hidden"
      >
         <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity text-[#FF3E00] pointer-events-none">
          <span className="font-mono text-6xl font-bold">03</span>
        </div>
        <div className="bg-dots absolute inset-0 opacity-10 pointer-events-none group-hover:opacity-30 transition-opacity"></div>
        <div className="content relative z-10">
          <span className="text-xs uppercase tracking-widest text-[#FF3E00] font-bold border border-[#FF3E00] px-2 py-1 inline-block mb-4">Original</span>
          <h3 className="font-display text-5xl md:text-6xl mt-2 text-[#FF3E00] leading-none glitch-hover select-none" data-text="PULSO">Pulso</h3>
          <p className="text-sm text-[#888888] mt-6 font-medium leading-relaxed group-hover:text-[#bbbbbb] transition-colors max-w-[250px] md:max-w-md xl:max-w-[250px]">El tablero está vivo. Las minas mutan con el ritmo. Despeja el campo antes de que el próximo pulso reinicie la zona segura.</p>
        </div>
        <div className="bg-[#FF3E00] text-white p-4 text-center text-sm md:text-base font-bold tracking-widest uppercase mt-8 animate-pulse shadow-[0_0_20px_rgba(255,62,0,0.5)]">
          Modo Experimental
        </div>
      </motion.div>
    </div>
  );
}
