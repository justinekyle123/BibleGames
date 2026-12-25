'use client';

import { useEffect, useRef } from 'react';
import { CovenantGameEngine } from '../engine';
import { SoundEngine } from '@/features/audio/soundEngine';
import { EngineCallbacks } from '../types';

interface GameCanvasProps {
  sound: SoundEngine;
  callbacksRef: React.MutableRefObject<EngineCallbacks>;
  onEngineReady: (engine: CovenantGameEngine | null) => void;
}

export function GameCanvas({ sound, callbacksRef, onEngineReady }: GameCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const engine = new CovenantGameEngine(el, sound, {
      onHudUpdate: (hud) => callbacksRef.current.onHudUpdate(hud),
      onTriggerStory: (node) => callbacksRef.current.onTriggerStory(node),
      onTriggerWisdom: (q) => callbacksRef.current.onTriggerWisdom(q),
      onVictory: (summary) => callbacksRef.current.onVictory(summary),
      onGameOver: (summary) => callbacksRef.current.onGameOver(summary),
    });

    onEngineReady(engine);

    return () => {
      onEngineReady(null);
      engine.dispose();
    };
    // Mount once inside isolated container so React UI re-renders never tear down WebGL
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 h-full w-full overflow-hidden bg-[#1a140f]"
      aria-label="Covenant 2.5D game viewport"
    />
  );
}
