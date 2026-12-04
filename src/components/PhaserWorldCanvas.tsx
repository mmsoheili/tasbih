import React, { useEffect, useRef } from 'react';
import { WorldEngine, type WorldRenderSnapshot } from '../game/WorldEngine';

interface PhaserWorldCanvasProps {
  snapshot: WorldRenderSnapshot;
  lastDelta: { seq: number; delta: 1 | -1 | 0 };
  celebrationSeq: number;
  className?: string;
}

export const PhaserWorldCanvas: React.FC<PhaserWorldCanvasProps> = ({
  snapshot,
  lastDelta,
  celebrationSeq,
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<WorldEngine | null>(null);
  const initialSnapshotRef = useRef(snapshot);
  const prevSeqRef = useRef(lastDelta.seq);
  const prevCelebRef = useRef(celebrationSeq);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const engine = new WorldEngine(el, initialSnapshotRef.current);
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const delta: 1 | -1 | 0 =
      lastDelta.seq !== prevSeqRef.current ? lastDelta.delta : 0;
    prevSeqRef.current = lastDelta.seq;
    engineRef.current?.sync(snapshot, delta);
  }, [snapshot, lastDelta]);

  useEffect(() => {
    if (celebrationSeq !== prevCelebRef.current && celebrationSeq > 0) {
      prevCelebRef.current = celebrationSeq;
      engineRef.current?.celebrateCompletion();
    }
  }, [celebrationSeq]);

  return (
    <div
      ref={hostRef}
      className={`w-full h-full overflow-hidden select-none ${className}`}
      aria-label={snapshot.world.name.en}
    />
  );
};
