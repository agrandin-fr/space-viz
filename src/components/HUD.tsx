"use client";

import React from "react";
import { CELESTIAL_BODIES } from "../utils/spaceMath";

interface HUDProps {
  selectedBodyId: string | null;
  onSelectBody: (id: string | null) => void;
  isPaused: boolean;
  onTogglePause: () => void;
  isPanelOpen: boolean;
  onSetPanelOpen: (open: boolean) => void;
  viewMode: "fullscreen" | "navigation";
  onToggleViewMode: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isInspectMode: boolean;
  onToggleInspectMode: () => void;
  inspectLighting: "studio" | "solar";
  onToggleInspectLighting: () => void;
  isFreeRoam: boolean;
  onToggleFreeRoam: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  selectedBodyId,
  onSelectBody,
  isPaused,
  onTogglePause,
  isPanelOpen,
  onSetPanelOpen,
  viewMode,
  onToggleViewMode,
  isMuted,
  onToggleMute,
  isInspectMode,
  onToggleInspectMode,
  inspectLighting,
  onToggleInspectLighting,
  isFreeRoam,
  onToggleFreeRoam,
}) => {
  const selectedBody = CELESTIAL_BODIES.find((b) => b.id === selectedBodyId);

  // If panel is closed or no body is selected, don't show the sidebar
  const showPopup = isPanelOpen && selectedBody;

  return (
    <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 md:p-6 select-none font-sans">
      {/* Header Area (Toggle Button + Discreet Controls) */}
      <header className="absolute top-4 left-4 z-30 pointer-events-auto flex items-center gap-2">
        {/* Toggle Mode Button */}
        <button
          onClick={onToggleViewMode}
          className="bg-slate-950/80 backdrop-blur-md border border-white/10 text-white hover:bg-slate-900/80 p-2.5 rounded-xl shadow-2xl transition-all duration-300 flex items-center gap-1.5 cursor-pointer text-xs font-semibold uppercase tracking-wider"
          title={viewMode === "fullscreen" ? "Activer le mode Interactif/Navigation" : "Activer le mode Plein Écran"}
        >
          {viewMode === "fullscreen" ? (
            <>
              {/* Navigation Map/Compass Icon */}
              <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              <span>Mode Interactif</span>
            </>
          ) : (
            <>
              {/* Fullscreen Eye Icon */}
              <svg className="w-4 h-4 text-emerald-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span>Cinématique</span>
            </>
          )}
        </button>

        {/* Brand Logo & Controls (only shown in navigation mode) */}
        {viewMode === "navigation" && (
          <>
            <div className="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2 shadow-2xl flex flex-col transition-all duration-300">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <h1 className="text-xs font-bold tracking-wider text-white uppercase font-sans">
                  SpaceViz <span className="text-blue-400 font-light font-mono text-[9px]">3D</span>
                </h1>
              </div>
            </div>

            <div className="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl p-1 shadow-2xl flex items-center gap-1">
              {/* Play / Pause button */}
              <button
                onClick={onTogglePause}
                disabled={isInspectMode} // Orbits are paused/automated in these modes
                className={`px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-wider rounded-lg transition-all duration-300 flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isPaused || isInspectMode
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/35"
                    : "bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/35"
                }`}
              >
                {isPaused || isInspectMode ? (
                  <>
                    <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                    <span>Play</span>
                  </>
                ) : (
                  <>
                    <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                    </svg>
                    <span>Pause</span>
                  </>
                )}
              </button>

              {/* Space Ambient Audio Toggle button */}
              <button
                onClick={onToggleMute}
                className={`px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-wider rounded-lg transition-all duration-300 flex items-center gap-1.5 cursor-pointer ${
                  isMuted
                    ? "bg-slate-800/80 text-slate-400 border border-white/5 hover:bg-slate-700/80 hover:text-white"
                    : "bg-blue-500/20 text-blue-400 border border-blue-500/30 hover:bg-blue-500/35 animate-pulse"
                }`}
                title={isMuted ? "Activer la musique spatiale" : "Couper la musique"}
              >
                {isMuted ? (
                  <>
                    <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                      <path d="M4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                    </svg>
                    <span>Musique Off</span>
                  </>
                ) : (
                  <>
                    <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                    </svg>
                    <span>Musique On</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </header>

      {/* Screen-Space Sidebar (Right Side - Navigation Mode only) */}
      {viewMode === "navigation" && showPopup && (
        <aside className="fixed right-0 top-0 h-full w-full sm:w-80 bg-slate-900/90 backdrop-blur-md border-l border-white/10 z-20 flex flex-col p-6 text-white shadow-2xl pointer-events-auto overflow-y-auto hud-scrollbar">
          {/* Close Button */}
          <button
            onClick={() => onSetPanelOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer absolute top-4 right-4"
            title="Masquer le panneau"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Title Area */}
          <div className="pr-6 mt-4">
            <h2 className="text-2xl font-bold tracking-wide text-white">{selectedBody.name}</h2>
            <span className="text-[10px] text-slate-400 tracking-wider uppercase font-mono">
              {selectedBody.id === "sun" ? "Étoile centrale G2V" : "Corps Céleste"}
            </span>
          </div>

          {/* Description */}
          <p className="text-xs text-slate-300 leading-relaxed mt-4 border-t border-white/10 pt-4">
            {selectedBody.description}
          </p>

          {/* Telemetry Stats */}
          <div className="mt-6">
            <h3 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-3 font-mono">
              Données Physiques
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs py-1 border-b border-white/5 gap-2">
                <span className="text-slate-400">Distance</span>
                <span className="text-white font-mono font-medium text-right">{selectedBody.stats.distanceSunReal}</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-b border-white/5 gap-2">
                <span className="text-slate-400">Rayon</span>
                <span className="text-white font-mono font-medium text-right">{selectedBody.stats.radiusReal}</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-b border-white/5 gap-2">
                <span className="text-slate-400">Gravité</span>
                <span className="text-white font-mono font-medium text-right">{selectedBody.stats.gravity}</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-b border-white/5 gap-2">
                <span className="text-slate-400">Température</span>
                <span className="text-white font-mono font-medium text-right">{selectedBody.stats.tempRange}</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-b border-white/5 gap-2">
                <span className="text-slate-400">Lunes</span>
                <span className="text-white font-mono font-medium text-right">{selectedBody.stats.moons}</span>
              </div>
            </div>
          </div>

          {/* Inspection Mode Controls */}
          <div className="mt-6 border-t border-white/10 pt-5">
            <h3 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-3 font-mono">
              Outils d'Observation
            </h3>
            
            <div className="space-y-3">
              {/* Toggle Inspect Mode */}
              <button
                onClick={onToggleInspectMode}
                className={`w-full py-2 px-3 text-xs font-semibold uppercase tracking-wider rounded-xl transition-all duration-300 border flex items-center justify-center gap-2 cursor-pointer ${
                  isInspectMode
                    ? "bg-amber-500/20 text-amber-400 border-amber-500/30 hover:bg-amber-500/30"
                    : "bg-blue-500/10 text-blue-300 border-blue-500/20 hover:bg-blue-500/20 hover:text-white"
                }`}
              >
                {isInspectMode ? (
                  <>
                    <svg className="w-3.5 h-3.5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    <span>Quitter Focus</span>
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5 text-blue-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span>Inspecter l'Astre</span>
                  </>
                )}
              </button>

              {/* Lighting Mode Selector (Only visible if inspect mode is active) */}
              {isInspectMode && (
                <div className="bg-white/5 border border-white/5 rounded-xl p-2 flex flex-col gap-1.5 transition-all duration-300">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                    Mode d'Éclairage
                  </span>
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      onClick={inspectLighting === "solar" ? onToggleInspectLighting : undefined}
                      disabled={inspectLighting === "studio"}
                      className={`py-1 text-[9px] font-semibold uppercase rounded-lg transition-all duration-200 cursor-pointer disabled:opacity-90 ${
                        inspectLighting === "studio"
                          ? "bg-white/10 text-white font-bold border border-white/10"
                          : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
                      }`}
                    >
                      Studio
                    </button>
                    <button
                      onClick={inspectLighting === "studio" ? onToggleInspectLighting : undefined}
                      disabled={inspectLighting === "solar"}
                      className={`py-1 text-[9px] font-semibold uppercase rounded-lg transition-all duration-200 cursor-pointer disabled:opacity-90 ${
                        inspectLighting === "solar"
                          ? "bg-white/10 text-white font-bold border border-white/10"
                          : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
                      }`}
                    >
                      Soleil
                    </button>
                  </div>
                </div>
              )}

              {/* Toggle Free Roam / Lock camera target */}
              <button
                onClick={onToggleFreeRoam}
                disabled={isInspectMode} // Free roam is not allowed while focusing an isolated inspection view
                className={`w-full py-2 px-3 text-xs font-semibold uppercase tracking-wider rounded-xl transition-all duration-300 border flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isFreeRoam
                    ? "bg-purple-500/20 text-purple-400 border-purple-500/30 hover:bg-purple-500/30"
                    : "bg-blue-500/10 text-blue-300 border-blue-500/20 hover:bg-blue-500/20 hover:text-white"
                }`}
              >
                {isFreeRoam ? (
                  <>
                    <svg className="w-3.5 h-3.5 text-purple-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <span>Cibler l'Astre</span>
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    <span>Vol Libre</span>
                  </>
                )}
              </button>

              {/* Keyboard flight helper card */}
              {isFreeRoam && (
                <div className="bg-white/5 border border-white/5 rounded-xl p-3 shadow-inner text-[10px] text-slate-400 space-y-1.5">
                  <span className="text-[8px] font-bold text-purple-400 block uppercase font-mono tracking-wider">
                    Commandes de Navigation
                  </span>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[9px] leading-relaxed">
                    <div className="flex justify-between border-b border-white/5 pb-0.5"><span className="text-slate-500">Z / W</span> <span className="text-white">Avancer</span></div>
                    <div className="flex justify-between border-b border-white/5 pb-0.5"><span className="text-slate-500">S</span> <span className="text-white">Reculer</span></div>
                    <div className="flex justify-between border-b border-white/5 pb-0.5"><span className="text-slate-500">Q / A / ←</span> <span className="text-white">Strafe G.</span></div>
                    <div className="flex justify-between border-b border-white/5 pb-0.5"><span className="text-slate-500">D / →</span> <span className="text-white">Strafe D.</span></div>
                    <div className="flex justify-between border-b border-white/5 pb-0.5"><span className="text-slate-500">A / Q</span> <span className="text-white">Rot. G.</span></div>
                    <div className="flex justify-between border-b border-white/5 pb-0.5"><span className="text-slate-500">E</span> <span className="text-white">Rot. D.</span></div>
                    <div className="flex justify-between border-b border-white/5 pb-0.5"><span className="text-slate-500">Space / ↑</span> <span className="text-white">Monter</span></div>
                    <div className="flex justify-between border-b border-white/5 pb-0.5"><span className="text-slate-500">Shift / ↓</span> <span className="text-white">Descendre</span></div>
                  </div>
                  <p className="italic text-[8px] text-slate-500 leading-normal pt-1">
                    * Glissez le clic gauche pour orienter le vol.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Fun Fact */}
          <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/5 shadow-inner">
            <span className="text-[9px] font-bold text-amber-400 uppercase tracking-wider block mb-1 font-mono">
              Anecdote
            </span>
            <p className="text-xs text-slate-300 leading-relaxed italic">
              &ldquo;{selectedBody.stats.funFact}&rdquo;
            </p>
          </div>
        </aside>
      )}

      {/* Floating Button to Re-open Sidebar (Navigation Mode only, bottom on mobile, right on desktop) */}
      {viewMode === "navigation" && !showPopup && (
        <div className="absolute right-4 bottom-4 md:bottom-auto md:top-6 md:right-6 pointer-events-none flex md:block justify-center">
          <button
            onClick={() => onSetPanelOpen(true)}
            className="bg-slate-950/80 backdrop-blur-md border border-white/10 text-slate-300 hover:text-white px-4 py-2.5 rounded-xl shadow-2xl hover:border-white/20 hover:bg-slate-900/80 transition-all duration-300 flex items-center gap-1.5 cursor-pointer font-sans text-xs font-semibold uppercase tracking-wider pointer-events-auto"
          >
            <svg className="w-3.5 h-3.5 text-blue-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Afficher Détails
          </button>
        </div>
      )}

      {/* Navigation Controls (Discreet Bottom Bar - Navigation Mode only, hidden on mobile if sidebar is open) */}
      {viewMode === "navigation" && (
        <footer className="w-full flex justify-center pb-2 pointer-events-none">
          <div className={`bg-slate-950/50 backdrop-blur-xl border border-white/10 rounded-xl p-1.5 shadow-2xl flex gap-1 pointer-events-auto max-w-full overflow-x-auto scrollbar-none transition-all duration-300 ${showPopup ? 'hidden md:flex' : 'flex'}`}>
            {CELESTIAL_BODIES.map((body) => {
              const isTarget = selectedBodyId === body.id;
              return (
                <button
                  key={body.id}
                  onClick={() => onSelectBody(body.id)}
                  disabled={isInspectMode} // Selectors disabled to keep focus
                  className={`px-2.5 py-1 text-[9px] md:text-xs font-medium rounded-lg transition-all duration-300 cursor-pointer flex items-center gap-1.5 border shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
                    isTarget
                      ? "bg-white/10 text-white font-semibold border-white/20 shadow-md"
                      : "text-slate-400 border-transparent hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full inline-block"
                    style={{
                      backgroundColor: body.color,
                      boxShadow: isTarget ? `0 0 8px ${body.color}` : "none",
                    }}
                  />
                  {body.name}
                </button>
              );
            })}
          </div>
        </footer>
      )}
    </div>
  );
};
