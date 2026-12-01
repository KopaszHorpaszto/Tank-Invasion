import { updateTowerCollections } from "./tower.js";
import { isLastWaveCompleted, spawnEnemies, startWave, updateWaveCountdown } from "./wave.js";
import { draw, updateUI } from "./renderer.js";
import { updateGameNotifications } from "./gamenotifications.js";
import { game, GAME_STATES, enemies, allies, towers, projectiles, explosions, drops, subornEffects } from "./gamestate.js";

let lastTime = performance.now();
let animationFrameId = null;
let gameLoopRunning = false;

export function update(deltaTime, realDeltaTime = deltaTime / game.speedMultiplier) {
    for (const explosion of [...explosions]) {
        explosion.update(deltaTime);

        if (explosion.finished) {
            const index = explosions.indexOf(explosion);

            if (index !== -1) {
                explosions.splice(index, 1);
            }

        }
    }
    for (const effect of [...subornEffects]) {
        effect.update(deltaTime);
        if (effect.finished) {
            const index = subornEffects.indexOf(effect);
            if (index !== -1) subornEffects.splice(index, 1);
        }
    }

    if (game.state !== GAME_STATES.PLAYING) {
        return;
    }

    updateGameNotifications(realDeltaTime);
    game.elapsedTime += realDeltaTime;

    const dropAnimationSpeed = game.speedMultiplier >= 2 ? 1.3 : 1;
    for (const drop of [...drops]) {
        drop.update(realDeltaTime, dropAnimationSpeed);
        if (drop.expired) {
            const index = drops.indexOf(drop);
            if (index !== -1) drops.splice(index, 1);
        }
    }

    if (game.gameOver || game.won) {

        stopGameLoop();
        return;
    }

    updateWaveCountdown(deltaTime);
    spawnEnemies(deltaTime);

    for (
        const enemy of [...enemies]
    ) {

        enemy.update(deltaTime);

        if (enemy.reachedEnd) {

            const index =
                enemies.indexOf(enemy);

            if (index !== -1) {
                enemies.splice(
                    index,
                    1
                );
            }
        }
    }
    for (const ally of [...allies]) {
        ally.update(deltaTime);
    }

    if (game.lives <= 0) {

        game.lives = 0;
        game.gameOver = true;
        game.state = GAME_STATES.DEFEAT;

        updateUI();

        return;
    }

    for (
        const tower of towers
    ) {
        tower.update(deltaTime);
    }
    updateTowerCollections(towers);
    for (const tower of towers) {
        tower.fireIfReady();
    }

    for (
        const projectile of [...projectiles]
    ) {

        projectile.update(deltaTime);

        if (projectile.dead) {

            const index =
                projectiles.indexOf(
                    projectile
                );

            if (index !== -1) {

                projectiles.splice(
                    index,
                    1
                );
            }
        }
    }

    if (game.enemiesToSpawn === 0 && enemies.length === 0) {

        if (isLastWaveCompleted()) {

            game.won = true;
            game.state = GAME_STATES.VICTORY;

            updateUI();

            return;
        }

        if (game.autoStart && game.wave > 0) {

            startWave();
        }
    }
}

export function gameLoop(currentTime) {

    if (!gameLoopRunning) {
        return;
    }

    const realDeltaTime = Math.min((currentTime - lastTime) / 1000, 0.1);
    lastTime = currentTime;

    update(realDeltaTime * game.speedMultiplier, realDeltaTime);

    draw();

    if (
        game.state !== GAME_STATES.PLAYING &&
        explosions.length === 0
    ) {
        stopGameLoop();
    }

    if (gameLoopRunning) {
        animationFrameId = requestAnimationFrame(gameLoop);
    }
}

export function startGameLoop() {

    if (game.state !== GAME_STATES.PLAYING) {
        return;
    }

    if (gameLoopRunning) {
        return;
    }

    gameLoopRunning = true;

    lastTime = performance.now();

    animationFrameId = requestAnimationFrame(gameLoop);
}

export function stopGameLoop() {
    gameLoopRunning = false;

    if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);

        animationFrameId = null;
    }
}

export function isGameLoopRunning() {
    return gameLoopRunning;
}
