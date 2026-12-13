// Central Game Management System for "Bucketlistt — Play Before You Go"
// Guarantees only one Three.js game loop runs at a time, manages lifecycle,
// keyboard/mobile input state, pause/resume, restart, and clean disposal.

import { gameAudio } from './gameAudio';
import { createRaftingController } from './raftingGame';
import { createParaglidingController } from './paraglidingGame';
import { createZiplineController } from './ziplineGame';
import { createTrekkingController } from './trekkingGame';
import { createCampingController } from './campingGame';
import { createBungeeController } from './bungeeGame';

let activeController = null;
let activeGameId = null;
let activeContainer = null;
let activeCallbacks = null;

const GAME_FACTORIES = {
  rafting: createRaftingController,
  paragliding: createParaglidingController,
  zipline: createZiplineController,
  trekking: createTrekkingController,
  camping: createCampingController,
  bungee: createBungeeController,
};

function launchGame(gameId, container, callbacks = {}) {
  if (!container) {
    console.error(`[GameManager] Missing mount container for ${gameId}`);
    return null;
  }

  stopCurrentGame();

  const factory = GAME_FACTORIES[gameId];
  if (!factory) {
    console.error(`[GameManager] Unknown game id: ${gameId}`);
    return null;
  }

  activeGameId = gameId;
  activeContainer = container;
  activeCallbacks = callbacks;

  activeController = factory(container, callbacks);
  if (activeController && typeof activeController.mount === 'function') {
    activeController.mount();
  }
  return activeController;
}

export function startRaftingGame(container, callbacks) {
  return launchGame('rafting', container, callbacks);
}

export function startParaglidingGame(container, callbacks) {
  return launchGame('paragliding', container, callbacks);
}

export function startZiplineGame(container, callbacks) {
  return launchGame('zipline', container, callbacks);
}

export function startTrekkingGame(container, callbacks) {
  return launchGame('trekking', container, callbacks);
}

export function startCampingGame(container, callbacks) {
  return launchGame('camping', container, callbacks);
}

export function startBungeeGame(container, callbacks) {
  return launchGame('bungee', container, callbacks);
}

export function startAdventureById(gameId, container, callbacks) {
  switch (gameId) {
    case 'rafting':
      return startRaftingGame(container, callbacks);
    case 'paragliding':
      return startParaglidingGame(container, callbacks);
    case 'zipline':
      return startZiplineGame(container, callbacks);
    case 'trekking':
      return startTrekkingGame(container, callbacks);
    case 'camping':
      return startCampingGame(container, callbacks);
    case 'bungee':
      return startBungeeGame(container, callbacks);
    default:
      return launchGame(gameId, container, callbacks);
  }
}

export function beginActiveGamePlay() {
  if (activeController && typeof activeController.beginCountdown === 'function') {
    activeController.beginCountdown();
  }
}

export function pauseCurrentGame() {
  if (activeController && typeof activeController.pause === 'function') {
    activeController.pause();
  }
}

export function resumeCurrentGame() {
  if (activeController && typeof activeController.resume === 'function') {
    activeController.resume();
  }
}

export function stopCurrentGame() {
  gameAudio.stopAmbient();
  if (activeController && typeof activeController.dispose === 'function') {
    try {
      activeController.dispose();
    } catch (err) {
      console.warn('[GameManager] Error disposing controller:', err);
    }
  }
  activeController = null;
}

export function restartCurrentGame() {
  if (!activeGameId || !activeContainer) return null;
  const controller = launchGame(activeGameId, activeContainer, activeCallbacks || {});
  if (controller && typeof controller.beginCountdown === 'function') {
    controller.beginCountdown();
  }
  return controller;
}

export function returnToAdventureSelection(onNavigateBack) {
  stopCurrentGame();
  activeGameId = null;
  activeContainer = null;
  activeCallbacks = null;
  if (typeof onNavigateBack === 'function') {
    onNavigateBack();
  }
}

export function setGameControlInput(controlKey, isPressed) {
  if (activeController && typeof activeController.setInput === 'function') {
    activeController.setInput(controlKey, isPressed);
  }
}

export function triggerGameSpecialAction() {
  if (activeController && typeof activeController.triggerAction === 'function') {
    activeController.triggerAction();
  }
}

export function toggleGameCameraMode() {
  if (activeController && typeof activeController.toggleCameraMode === 'function') {
    return activeController.toggleCameraMode();
  }
  return 'chase';
}
