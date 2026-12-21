'use client';

import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';

interface PortfolioGameProps {
  currentTheme: 'calm' | 'estetik' | 'unique';
  onInteractWithZone: (zoneType: string) => void;
}

export default function PortfolioGame({ currentTheme, onInteractWithZone }: PortfolioGameProps) {
  const gameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!gameRef.current) return;

    // Skema warna background & elemen sesuai 3 Tema
    const themeConfig = {
      calm: { bg: 0x1e293b, player: 0x38bdf8, projectZone: 0x34d399, certZone: 0xfbbf24 },
      estetik: { bg: 0x09090b, player: 0xe4e4e7, projectZone: 0xa855f7, certZone: 0xec4899 },
      unique: { bg: 0x2e1065, player: 0xfacc15, projectZone: 0x06b6d4, certZone: 0xf43f5e }
    };

    const currentColors = themeConfig[currentTheme] || themeConfig.calm;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
      height: 450,
      parent: gameRef.current,
      physics: {
        default: 'arcade',
        arcade: { gravity: { x: 0, y: 0 }, debug: false }
      },
      scene: {
        create: function (this: Phaser.Scene) {
          const scene = this;
          scene.cameras.main.setBackgroundColor(currentColors.bg);

          // Player (Dengan animasi scaling juicy saat bergerak)
          const player = scene.add.rectangle(400, 225, 36, 36, currentColors.player);
          scene.physics.add.existing(player);
          const playerBody = player.body as Phaser.Physics.Arcade.Body;
          playerBody.setCollideWorldBounds(true);

          // Zone Projects
          const projectZone = scene.add.rectangle(200, 225, 100, 100, currentColors.projectZone, 0.8);
          scene.add.text(150, 150, '🎮 GAME PROJECTS', { fontSize: '12px', color: '#ffffff', fontStyle: 'bold' });
          scene.physics.add.existing(projectZone, true);

          // Zone Certificates
          const certZone = scene.add.rectangle(600, 225, 100, 100, currentColors.certZone, 0.8);
          scene.add.text(540, 150, '📜 CERTIFICATES', { fontSize: '12px', color: '#ffffff', fontStyle: 'bold' });
          scene.physics.add.existing(certZone, true);

          // Controls
          const cursors = scene.input.keyboard?.createCursorKeys();

          // Juice VFX: Camera Shake & Flash saat masuk zona
          let hasOverlapped = false;

          scene.physics.add.overlap(player, projectZone, () => {
            if (!hasOverlapped) {
              scene.cameras.main.shake(150, 0.005);
              scene.cameras.main.flash(100, 52, 211, 153);
              hasOverlapped = true;
              onInteractWithZone('projects');
              setTimeout(() => { hasOverlapped = false; }, 1000);
            }
          });

          scene.physics.add.overlap(player, certZone, () => {
            if (!hasOverlapped) {
              scene.cameras.main.shake(150, 0.005);
              scene.cameras.main.flash(100, 251, 191, 36);
              hasOverlapped = true;
              onInteractWithZone('certificates');
              setTimeout(() => { hasOverlapped = false; }, 1000);
            }
          });

          // Game Loop & Movement
          scene.events.on('update', () => {
            const speed = 220;
            playerBody.setVelocity(0);

            let moving = false;
            if (cursors?.left.isDown) { playerBody.setVelocityX(-speed); moving = true; }
            if (cursors?.right.isDown) { playerBody.setVelocityX(speed); moving = true; }
            if (cursors?.up.isDown) { playerBody.setVelocityY(-speed); moving = true; }
            if (cursors?.down.isDown) { playerBody.setVelocityY(speed); moving = true; }

            // Juicy Scale Animation saat bergerak
            if (moving) {
              player.setScale(1.1, 0.9);
            } else {
              player.setScale(1.0, 1.0);
            }
          });
        }
      }
    };

    const game = new Phaser.Game(config);

    return () => {
      game.destroy(true);
    };
  }, [currentTheme]);

  return <div ref={gameRef} className="rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-700 hover:border-teal-400 transition-all duration-300" />;
}