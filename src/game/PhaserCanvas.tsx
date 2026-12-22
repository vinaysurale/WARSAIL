import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import Phaser from 'phaser';
import { VillageScene, type VillageSceneSnapshot } from './VillageScene';

export interface PhaserCanvasHandle {
  triggerAttackBeam: (targetBuildingId: string, outcome: 'breached' | 'blocked' | 'running') => void;
  triggerCelebrationConfetti: () => void;
}

interface PhaserCanvasProps {
  snapshot: VillageSceneSnapshot;
  onSelectBuilding: (buildingId: string) => void;
  onVillagerClick: (villagerName: string, line: string) => void;
}

export const PhaserCanvas = forwardRef<PhaserCanvasHandle, PhaserCanvasProps>(
  function PhaserCanvas({ snapshot, onSelectBuilding, onVillagerClick }, ref) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const gameRef = useRef<Phaser.Game | null>(null);
    const sceneRef = useRef<VillageScene | null>(null);
    const callbackRef = useRef({ onSelectBuilding, onVillagerClick });
    callbackRef.current = { onSelectBuilding, onVillagerClick };

    useImperativeHandle(ref, () => ({
      triggerAttackBeam: (targetBuildingId, outcome) => {
        sceneRef.current?.triggerAttackBeam(targetBuildingId, outcome);
      },
      triggerCelebrationConfetti: () => {
        sceneRef.current?.triggerCelebrationConfetti();
      },
    }));

    useEffect(() => {
      if (!containerRef.current || gameRef.current) return;

      const scene = new VillageScene();
      sceneRef.current = scene;

      const game = new Phaser.Game({
        type: Phaser.AUTO,
        width: 1000,
        height: 600,
        parent: containerRef.current,
        backgroundColor: '#E7E4C9',
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        scene: [],
        render: {
          antialias: true,
        },
        audio: {
          noAudio: true,
        },
      });

      game.scene.add('VillageScene', scene, true, {
        snapshot,
        onSelectBuilding: (id: string) => callbackRef.current.onSelectBuilding(id),
        onVillagerClick: (name: string, line: string) =>
          callbackRef.current.onVillagerClick(name, line),
      });

      gameRef.current = game;

      return () => {
        gameRef.current?.destroy(true);
        gameRef.current = null;
        sceneRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      sceneRef.current?.applySnapshot(snapshot);
    }, [snapshot]);

    return (
      <div
        ref={containerRef}
        className="warsail-phaser-host"
        role="application"
        aria-label={`Interactive 2D village map for ${snapshot.village.name}. Click buildings to inspect them.`}
      />
    );
  }
);
