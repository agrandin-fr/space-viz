"use client";

import React, { useState, useEffect, useRef } from "react";
import { OrbitCanvas } from "@/components/OrbitCanvas";
import { HUD } from "@/components/HUD";

// Intercept and mute deprecated Three.js console warnings that clutter the logs
if (typeof window !== "undefined") {
  const originalWarn = console.warn;
  console.warn = (...args: any[]) => {
    if (
      args[0] &&
      typeof args[0] === "string" &&
      (args[0].includes("THREE.Clock: This module has been deprecated") ||
        args[0].includes("THREE.WebGLShadowMap: PCFSoftShadowMap has been deprecated"))
    ) {
      return;
    }
    originalWarn(...args);
  };
}

export default function Home() {
  const [selectedBodyId, setSelectedBodyId] = useState<string | null>("sun");
  const [isPaused, setIsPaused] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [viewMode, setViewMode] = useState<"fullscreen" | "navigation">("navigation");
  
  // Inspect Mode States
  const [isInspectMode, setIsInspectMode] = useState(false);
  const [inspectLighting, setInspectLighting] = useState<"studio" | "solar">("studio");

  // Free Roam (Keyboard flight mode)
  const [isFreeRoam, setIsFreeRoam] = useState(false);

  // Ambient Music State and Controllers
  const [isMuted, setIsMuted] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const audio = new globalThis.Audio("/audio/space_ambient.mp3");
      audio.loop = true;
      audio.volume = 0.35; // Gentle background volume
      audioRef.current = audio;

      return () => {
        audio.pause();
      };
    }
  }, []);

  const handleToggleMute = () => {
    if (!audioRef.current) return;
    if (isMuted) {
      audioRef.current.play().catch((err) => {
        console.warn("Audio playback blocked by browser autoplay rules:", err);
      });
      setIsMuted(false);
    } else {
      audioRef.current.pause();
      setIsMuted(true);
    }
  };

  const handleSelectBody = (id: string | null) => {
    setSelectedBodyId(id);
    if (id) {
      setIsPanelOpen(true); // Re-open info panel when a body is selected
      setIsFreeRoam(false); // Re-lock camera to the selected planet
    } else {
      setIsPanelOpen(false); // Close info panel when deselecting
      setIsInspectMode(false); // Force exit inspect mode when deselecting
      setIsFreeRoam(true);  // Automatically release orbit locks and enter free flight mode
    }
  };

  const handleToggleViewMode = () => {
    setViewMode((prev) => {
      const next = prev === "fullscreen" ? "navigation" : "fullscreen";
      if (next === "fullscreen") {
        setIsInspectMode(false); // Force exit inspect mode when switching to cinematic
        setIsFreeRoam(false); // Force exit free roam when switching to cinematic
      }
      return next;
    });
  };

  const handleClosePanel = (open: boolean) => {
    setIsPanelOpen(open);
    if (!open) {
      setIsInspectMode(false); // Automatically exit inspect mode when panel is closed
      setSelectedBodyId(null);  // Clear selected body to release orbit lock
      setIsFreeRoam(true);      // Enter free flight mode
    }
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black select-none">
      {/* 3D React Three Fiber Space Scene */}
      <OrbitCanvas
        selectedBodyId={selectedBodyId}
        onSelectBody={handleSelectBody}
        isPaused={isPaused}
        viewMode={viewMode}
        isInspectMode={isInspectMode}
        inspectLighting={inspectLighting}
        isFreeRoam={isFreeRoam}
        onSetFreeRoam={setIsFreeRoam}
      />

      {/* Overlaid UI Controls and Information Panels */}
      <HUD
        selectedBodyId={selectedBodyId}
        onSelectBody={handleSelectBody}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((p) => !p)}
        isPanelOpen={isPanelOpen}
        onSetPanelOpen={handleClosePanel}
        viewMode={viewMode}
        onToggleViewMode={handleToggleViewMode}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        isInspectMode={isInspectMode}
        onToggleInspectMode={() => setIsInspectMode((prev) => !prev)}
        inspectLighting={inspectLighting}
        onToggleInspectLighting={() =>
          setInspectLighting((prev) => (prev === "studio" ? "solar" : "studio"))
        }
        isFreeRoam={isFreeRoam}
        onToggleFreeRoam={() => setIsFreeRoam((p) => !p)}
      />
    </main>
  );
}
